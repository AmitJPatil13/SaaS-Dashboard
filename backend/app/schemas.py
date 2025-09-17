from pydantic import BaseModel, EmailStr, validator
from typing import List, Optional, Dict, Any
from datetime import datetime, date
from uuid import UUID
import re

# User Schemas
class UserBase(BaseModel):
    username: str
    email: EmailStr

class UserCreate(UserBase):
    password: str
    
    @validator('password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        if not re.search(r'[A-Za-z]', v):
            raise ValueError('Password must contain at least one letter')
        if not re.search(r'\d', v):
            raise ValueError('Password must contain at least one digit')
        return v

class UserLogin(BaseModel):
    username: str
    password: str

class User(UserBase):
    user_id: UUID
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class UserResponse(BaseModel):
    user_id: UUID
    username: str
    email: str
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class TokenData(BaseModel):
    user_id: Optional[UUID] = None

# Document Schemas
class DocumentBase(BaseModel):
    contract_name: Optional[str] = None
    parties: Optional[List[str]] = None
    expiry_date: Optional[date] = None
    status: Optional[str] = "Active"
    risk_score: Optional[str] = "Low"

class DocumentCreate(DocumentBase):
    pass

class DocumentUpdate(DocumentBase):
    contract_name: Optional[str] = None
    parties: Optional[List[str]] = None
    expiry_date: Optional[date] = None
    status: Optional[str] = None
    risk_score: Optional[str] = None

class Document(DocumentBase):
    doc_id: UUID
    user_id: UUID
    filename: str
    original_filename: str
    file_size: Optional[int]
    mime_type: Optional[str]
    uploaded_on: datetime
    processing_status: str
    chunk_count: int
    metadata: Optional[Dict[str, Any]]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class DocumentResponse(BaseModel):
    doc_id: UUID
    contract_name: Optional[str]
    parties: Optional[List[str]]
    expiry_date: Optional[date]
    status: str
    risk_score: str
    filename: str
    file_size: Optional[int]
    uploaded_on: datetime
    processing_status: str
    chunk_count: int
    
    class Config:
        from_attributes = True

class DocumentListResponse(BaseModel):
    documents: List[DocumentResponse]
    total: int
    page: int
    per_page: int
    total_pages: int

# Chunk Schemas
class ChunkBase(BaseModel):
    text_chunk: str
    chunk_index: int
    metadata: Optional[Dict[str, Any]] = None

class ChunkCreate(ChunkBase):
    doc_id: UUID
    user_id: UUID
    embedding: Optional[List[float]] = None

class Chunk(ChunkBase):
    chunk_id: UUID
    doc_id: UUID
    user_id: UUID
    created_at: datetime
    
    class Config:
        from_attributes = True

class ChunkResponse(BaseModel):
    chunk_id: UUID
    text_chunk: str
    metadata: Optional[Dict[str, Any]]
    similarity: Optional[float] = None
    document_name: Optional[str] = None
    
    class Config:
        from_attributes = True

# Query Schemas
class QueryRequest(BaseModel):
    question: str
    limit: Optional[int] = 10
    
    @validator('question')
    def validate_question(cls, v):
        if not v or len(v.strip()) < 3:
            raise ValueError('Question must be at least 3 characters long')
        return v.strip()

class QueryResponse(BaseModel):
    question: str
    answer: str
    chunks: List[ChunkResponse]
    total_chunks: int
    processing_time: float

# Upload Schemas
class UploadResponse(BaseModel):
    doc_id: UUID
    filename: str
    file_size: int
    processing_status: str
    message: str

# Mock LlamaCloud Schemas
class MockChunkData(BaseModel):
    chunk_id: str
    text: str
    embedding: List[float]
    metadata: Dict[str, Any]

class MockParseResponse(BaseModel):
    document_id: str
    chunks: List[MockChunkData]
    total_chunks: int
    processing_time: float

# Error Schemas
class ErrorResponse(BaseModel):
    error: str
    detail: Optional[str] = None
    code: Optional[str] = None

# Pagination Schemas
class PaginationParams(BaseModel):
    page: int = 1
    per_page: int = 10
    
    @validator('page')
    def validate_page(cls, v):
        if v < 1:
            raise ValueError('Page must be greater than 0')
        return v
    
    @validator('per_page')
    def validate_per_page(cls, v):
        if v < 1 or v > 100:
            raise ValueError('Per page must be between 1 and 100')
        return v

# Filter Schemas
class DocumentFilters(BaseModel):
    status: Optional[str] = None
    risk_score: Optional[str] = None
    search: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
