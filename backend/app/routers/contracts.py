from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc
from typing import Optional, List
import os
import uuid
import aiofiles
from datetime import datetime, date
import logging

from app.database import get_db
from app.models import User, Document, Chunk
from app.schemas import (
    DocumentResponse, DocumentListResponse, DocumentUpdate, 
    UploadResponse, ErrorResponse, PaginationParams, DocumentFilters
)
from app.auth import get_current_active_user
from app.config import settings
from app.services.llamacloud_mock import llamacloud_service

logger = logging.getLogger(__name__)
router = APIRouter()

# Allowed file extensions and MIME types
ALLOWED_EXTENSIONS = {
    'pdf': 'application/pdf',
    'txt': 'text/plain',
    'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
}

def validate_file(file: UploadFile) -> bool:
    """Validate uploaded file"""
    if not file.filename:
        return False
    
    # Check file extension
    file_ext = file.filename.split('.')[-1].lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        return False
    
    # Check content type
    if file.content_type not in ALLOWED_EXTENSIONS.values():
        return False
    
    return True

@router.get("/", response_model=DocumentListResponse)
async def list_contracts(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    status: Optional[str] = Query(None),
    risk_score: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """List user's contracts with filtering and pagination"""
    try:
        # Build query with user isolation
        query = db.query(Document).filter(Document.user_id == current_user.user_id)
        
        # Apply filters
        if status:
            query = query.filter(Document.status == status)
        
        if risk_score:
            query = query.filter(Document.risk_score == risk_score)
        
        if search:
            search_term = f"%{search}%"
            query = query.filter(
                or_(
                    Document.contract_name.ilike(search_term),
                    Document.filename.ilike(search_term),
                    Document.parties.op('&&')(f'{{{search}}}')  # Array contains
                )
            )
        
        # Get total count
        total = query.count()
        
        # Apply pagination and ordering
        documents = query.order_by(desc(Document.uploaded_on)).offset(
            (page - 1) * per_page
        ).limit(per_page).all()
        
        # Convert to response format
        document_responses = []
        for doc in documents:
            doc_response = DocumentResponse(
                doc_id=doc.doc_id,
                contract_name=doc.contract_name,
                parties=doc.parties,
                expiry_date=doc.expiry_date,
                status=doc.status,
                risk_score=doc.risk_score,
                filename=doc.original_filename,
                file_size=doc.file_size,
                uploaded_on=doc.uploaded_on,
                processing_status=doc.processing_status,
                chunk_count=doc.chunk_count
            )
            document_responses.append(doc_response)
        
        total_pages = (total + per_page - 1) // per_page
        
        return DocumentListResponse(
            documents=document_responses,
            total=total,
            page=page,
            per_page=per_page,
            total_pages=total_pages
        )
        
    except Exception as e:
        logger.error(f"List contracts error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve contracts"
        )

@router.get("/{doc_id}", response_model=DocumentResponse)
async def get_contract(
    doc_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get specific contract details"""
    try:
        document = db.query(Document).filter(
            and_(
                Document.doc_id == doc_id,
                Document.user_id == current_user.user_id
            )
        ).first()
        
        if not document:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Contract not found"
            )
        
        return DocumentResponse(
            doc_id=document.doc_id,
            contract_name=document.contract_name,
            parties=document.parties,
            expiry_date=document.expiry_date,
            status=document.status,
            risk_score=document.risk_score,
            filename=document.original_filename,
            file_size=document.file_size,
            uploaded_on=document.uploaded_on,
            processing_status=document.processing_status,
            chunk_count=document.chunk_count
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get contract error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve contract"
        )

@router.post("/upload", response_model=UploadResponse)
async def upload_contract(
    file: UploadFile = File(...),
    contract_name: Optional[str] = Form(None),
    parties: Optional[str] = Form(None),
    expiry_date: Optional[str] = Form(None),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Upload and process a new contract"""
    try:
        # Validate file
        if not validate_file(file):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid file type. Allowed: {', '.join(ALLOWED_EXTENSIONS.keys())}"
            )
        
        # Check file size
        file_content = await file.read()
        if len(file_content) > settings.max_file_size:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File too large. Maximum size: {settings.max_file_size / 1024 / 1024:.1f}MB"
            )
        
        # Generate unique filename
        file_ext = file.filename.split('.')[-1].lower()
        unique_filename = f"{uuid.uuid4()}.{file_ext}"
        file_path = os.path.join(settings.upload_dir, unique_filename)
        
        # Save file
        async with aiofiles.open(file_path, 'wb') as f:
            await f.write(file_content)
        
        # Parse parties if provided
        parties_list = None
        if parties:
            parties_list = [p.strip() for p in parties.split(',') if p.strip()]
        
        # Parse expiry date if provided
        parsed_expiry_date = None
        if expiry_date:
            try:
                parsed_expiry_date = datetime.strptime(expiry_date, '%Y-%m-%d').date()
            except ValueError:
                logger.warning(f"Invalid expiry date format: {expiry_date}")
        
        # Create document record
        document = Document(
            user_id=current_user.user_id,
            filename=unique_filename,
            original_filename=file.filename,
            file_path=file_path,
            file_size=len(file_content),
            mime_type=file.content_type,
            contract_name=contract_name or file.filename,
            parties=parties_list,
            expiry_date=parsed_expiry_date,
            processing_status="processing"
        )
        
        db.add(document)
        db.commit()
        db.refresh(document)
        
        # Process document with mock LlamaCloud
        try:
            parse_response = await llamacloud_service.parse_document(
                file_path, file.filename, file.content_type
            )
            
            # Extract metadata from parsed content
            if parse_response.chunks:
                full_text = " ".join([chunk.text for chunk in parse_response.chunks])
                metadata = llamacloud_service.extract_contract_metadata(full_text)
                
                # Update document with extracted metadata
                if not document.contract_name or document.contract_name == file.filename:
                    document.contract_name = metadata.get("contract_name", file.filename)
                
                if not document.parties and metadata.get("parties"):
                    document.parties = metadata["parties"]
                
                if not document.risk_score:
                    document.risk_score = metadata.get("risk_score", "Low")
                
                document.metadata = metadata
            
            # Create chunk records
            chunk_count = 0
            for chunk_data in parse_response.chunks:
                chunk = Chunk(
                    doc_id=document.doc_id,
                    user_id=current_user.user_id,
                    text_chunk=chunk_data.text,
                    chunk_index=chunk_count,
                    embedding=chunk_data.embedding,
                    metadata=chunk_data.metadata
                )
                db.add(chunk)
                chunk_count += 1
            
            # Update document status
            document.processing_status = "completed"
            document.chunk_count = chunk_count
            
            db.commit()
            
            logger.info(f"Document processed successfully: {document.doc_id} ({chunk_count} chunks)")
            
        except Exception as e:
            logger.error(f"Document processing error: {e}")
            document.processing_status = "failed"
            db.commit()
            
            return UploadResponse(
                doc_id=document.doc_id,
                filename=file.filename,
                file_size=len(file_content),
                processing_status="failed",
                message=f"File uploaded but processing failed: {str(e)}"
            )
        
        return UploadResponse(
            doc_id=document.doc_id,
            filename=file.filename,
            file_size=len(file_content),
            processing_status="completed",
            message="Contract uploaded and processed successfully"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Upload contract error: {e}")
        # Clean up file if it was created
        if 'file_path' in locals() and os.path.exists(file_path):
            try:
                os.remove(file_path)
            except:
                pass
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to upload contract"
        )

@router.put("/{doc_id}", response_model=DocumentResponse)
async def update_contract(
    doc_id: uuid.UUID,
    update_data: DocumentUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Update contract metadata"""
    try:
        document = db.query(Document).filter(
            and_(
                Document.doc_id == doc_id,
                Document.user_id == current_user.user_id
            )
        ).first()
        
        if not document:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Contract not found"
            )
        
        # Update fields
        update_dict = update_data.dict(exclude_unset=True)
        for field, value in update_dict.items():
            setattr(document, field, value)
        
        document.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(document)
        
        return DocumentResponse(
            doc_id=document.doc_id,
            contract_name=document.contract_name,
            parties=document.parties,
            expiry_date=document.expiry_date,
            status=document.status,
            risk_score=document.risk_score,
            filename=document.original_filename,
            file_size=document.file_size,
            uploaded_on=document.uploaded_on,
            processing_status=document.processing_status,
            chunk_count=document.chunk_count
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Update contract error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update contract"
        )

@router.delete("/{doc_id}")
async def delete_contract(
    doc_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Delete a contract and its associated data"""
    try:
        document = db.query(Document).filter(
            and_(
                Document.doc_id == doc_id,
                Document.user_id == current_user.user_id
            )
        ).first()
        
        if not document:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Contract not found"
            )
        
        # Delete file from storage
        if document.file_path and os.path.exists(document.file_path):
            try:
                os.remove(document.file_path)
            except Exception as e:
                logger.warning(f"Failed to delete file {document.file_path}: {e}")
        
        # Delete from database (chunks will be deleted via CASCADE)
        db.delete(document)
        db.commit()
        
        logger.info(f"Contract deleted: {doc_id}")
        
        return {"message": "Contract deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Delete contract error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete contract"
        )

@router.get("/{doc_id}/chunks")
async def get_contract_chunks(
    doc_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get all chunks for a specific contract"""
    try:
        # Verify document ownership
        document = db.query(Document).filter(
            and_(
                Document.doc_id == doc_id,
                Document.user_id == current_user.user_id
            )
        ).first()
        
        if not document:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Contract not found"
            )
        
        # Get chunks
        chunks = db.query(Chunk).filter(
            and_(
                Chunk.doc_id == doc_id,
                Chunk.user_id == current_user.user_id
            )
        ).order_by(Chunk.chunk_index).all()
        
        chunk_responses = []
        for chunk in chunks:
            chunk_responses.append({
                "chunk_id": chunk.chunk_id,
                "text_chunk": chunk.text_chunk,
                "chunk_index": chunk.chunk_index,
                "metadata": chunk.metadata
            })
        
        return {
            "doc_id": doc_id,
            "contract_name": document.contract_name,
            "chunks": chunk_responses,
            "total_chunks": len(chunk_responses)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get contract chunks error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve contract chunks"
        )
