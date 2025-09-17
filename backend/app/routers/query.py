from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import and_, text
from typing import List
import time
import logging

from app.database import get_db
from app.models import User, Document, Chunk
from app.schemas import QueryRequest, QueryResponse, ChunkResponse
from app.auth import get_current_active_user
from app.services.llamacloud_mock import llamacloud_service

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/", response_model=QueryResponse)
async def query_contracts(
    query_request: QueryRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Query contracts using natural language"""
    start_time = time.time()
    
    try:
        # Generate query embedding
        query_embedding = llamacloud_service.generate_query_embedding(query_request.question)
        
        # Perform vector similarity search with user isolation
        # Using pgvector's cosine distance operator (<=>)
        similarity_query = text("""
            SELECT 
                c.chunk_id,
                c.text_chunk,
                c.metadata,
                d.contract_name,
                d.filename,
                1 - (c.embedding <=> :query_embedding) as similarity
            FROM chunks c
            JOIN documents d ON c.doc_id = d.doc_id
            WHERE c.user_id = :user_id
            ORDER BY c.embedding <=> :query_embedding
            LIMIT :limit
        """)
        
        result = db.execute(
            similarity_query,
            {
                "query_embedding": str(query_embedding),
                "user_id": str(current_user.user_id),
                "limit": query_request.limit
            }
        )
        
        # Process results
        chunk_responses = []
        relevant_chunks = []
        
        for row in result:
            chunk_response = ChunkResponse(
                chunk_id=row.chunk_id,
                text_chunk=row.text_chunk,
                metadata=row.metadata,
                similarity=round(row.similarity, 4),
                document_name=row.contract_name or row.filename
            )
            chunk_responses.append(chunk_response)
            relevant_chunks.append(row.text_chunk)
        
        # Generate mock AI answer
        ai_answer = llamacloud_service.generate_mock_answer(
            query_request.question, 
            relevant_chunks
        )
        
        processing_time = time.time() - start_time
        
        logger.info(f"Query processed: '{query_request.question}' -> {len(chunk_responses)} chunks in {processing_time:.2f}s")
        
        return QueryResponse(
            question=query_request.question,
            answer=ai_answer,
            chunks=chunk_responses,
            total_chunks=len(chunk_responses),
            processing_time=processing_time
        )
        
    except Exception as e:
        logger.error(f"Query error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process query"
        )

@router.post("/similar")
async def find_similar_chunks(
    query_request: QueryRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Find similar chunks without generating an AI answer"""
    try:
        # Generate query embedding
        query_embedding = llamacloud_service.generate_query_embedding(query_request.question)
        
        # Perform vector similarity search
        similarity_query = text("""
            SELECT 
                c.chunk_id,
                c.text_chunk,
                c.metadata,
                c.chunk_index,
                d.contract_name,
                d.filename,
                d.doc_id,
                1 - (c.embedding <=> :query_embedding) as similarity
            FROM chunks c
            JOIN documents d ON c.doc_id = d.doc_id
            WHERE c.user_id = :user_id
            ORDER BY c.embedding <=> :query_embedding
            LIMIT :limit
        """)
        
        result = db.execute(
            similarity_query,
            {
                "query_embedding": str(query_embedding),
                "user_id": str(current_user.user_id),
                "limit": query_request.limit
            }
        )
        
        # Process results
        similar_chunks = []
        for row in result:
            similar_chunks.append({
                "chunk_id": str(row.chunk_id),
                "doc_id": str(row.doc_id),
                "text_chunk": row.text_chunk,
                "chunk_index": row.chunk_index,
                "metadata": row.metadata,
                "similarity": round(row.similarity, 4),
                "contract_name": row.contract_name,
                "filename": row.filename
            })
        
        return {
            "query": query_request.question,
            "similar_chunks": similar_chunks,
            "total_found": len(similar_chunks)
        }
        
    except Exception as e:
        logger.error(f"Similar chunks error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to find similar chunks"
        )

@router.get("/suggestions")
async def get_query_suggestions(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get suggested queries based on user's contracts"""
    try:
        # Get user's document count
        doc_count = db.query(Document).filter(
            Document.user_id == current_user.user_id
        ).count()
        
        if doc_count == 0:
            return {
                "suggestions": [
                    "Upload some contracts to get personalized query suggestions"
                ]
            }
        
        # Return generic suggestions that work well with the mock data
        suggestions = [
            "What are the termination clauses in my contracts?",
            "Show me all liability limitations",
            "What payment terms are specified?",
            "Which contracts have the highest risk scores?",
            "What are the expiration dates of my contracts?",
            "Show me confidentiality clauses",
            "What are the renewal terms?",
            "Which contracts mention indemnification?",
            "What are the governing law clauses?",
            "Show me force majeure provisions"
        ]
        
        return {
            "suggestions": suggestions,
            "total_contracts": doc_count
        }
        
    except Exception as e:
        logger.error(f"Query suggestions error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get query suggestions"
        )

@router.get("/analytics")
async def get_query_analytics(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get analytics about user's contracts for better querying"""
    try:
        # Get contract statistics
        total_contracts = db.query(Document).filter(
            Document.user_id == current_user.user_id
        ).count()
        
        total_chunks = db.query(Chunk).filter(
            Chunk.user_id == current_user.user_id
        ).count()
        
        # Get status distribution
        status_query = text("""
            SELECT status, COUNT(*) as count
            FROM documents
            WHERE user_id = :user_id
            GROUP BY status
        """)
        
        status_result = db.execute(status_query, {"user_id": str(current_user.user_id)})
        status_distribution = {row.status: row.count for row in status_result}
        
        # Get risk distribution
        risk_query = text("""
            SELECT risk_score, COUNT(*) as count
            FROM documents
            WHERE user_id = :user_id
            GROUP BY risk_score
        """)
        
        risk_result = db.execute(risk_query, {"user_id": str(current_user.user_id)})
        risk_distribution = {row.risk_score: row.count for row in risk_result}
        
        # Get recent uploads
        recent_contracts = db.query(Document).filter(
            Document.user_id == current_user.user_id
        ).order_by(Document.uploaded_on.desc()).limit(5).all()
        
        recent_list = []
        for doc in recent_contracts:
            recent_list.append({
                "doc_id": str(doc.doc_id),
                "contract_name": doc.contract_name,
                "uploaded_on": doc.uploaded_on.isoformat(),
                "status": doc.status,
                "risk_score": doc.risk_score
            })
        
        return {
            "total_contracts": total_contracts,
            "total_chunks": total_chunks,
            "status_distribution": status_distribution,
            "risk_distribution": risk_distribution,
            "recent_contracts": recent_list,
            "searchable_content": total_chunks > 0
        }
        
    except Exception as e:
        logger.error(f"Query analytics error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get query analytics"
        )
