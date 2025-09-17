#!/usr/bin/env python3
"""
Working FastAPI application with direct configuration
"""
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy import create_engine, Column, String, DateTime, Integer, Text, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.sql import func
from pydantic import BaseModel
from typing import Optional, List
import uvicorn
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Database configuration
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:Supabase@3302@db.igqomljukgwspjbwdyvm.supabase.co:5432/postgres")

# Create FastAPI app
app = FastAPI(
    title="Contract Management SaaS API",
    description="AI-powered contract management platform",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Security
security = HTTPBearer(auto_error=False)

# Pydantic models
class HealthResponse(BaseModel):
    status: str
    message: str
    database: str
    version: str

class UserSignup(BaseModel):
    username: str
    email: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class AuthResponse(BaseModel):
    access_token: str
    token_type: str
    user: dict

# Database dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Routes
@app.get("/", response_model=HealthResponse)
async def root():
    """Root endpoint"""
    return HealthResponse(
        status="success",
        message="Contract Management SaaS API is running!",
        database="connected",
        version="1.0.0"
    )

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    try:
        # Test database connection
        with engine.connect() as conn:
            conn.execute("SELECT 1")
        
        return HealthResponse(
            status="healthy",
            message="All systems operational",
            database="connected",
            version="1.0.0"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection failed: {str(e)}"
        )

@app.post("/auth/signup", response_model=dict)
async def signup(user_data: UserSignup):
    """User signup endpoint"""
    return {
        "message": "Signup endpoint - Coming soon!",
        "user_data": user_data.dict(exclude={"password"})
    }

@app.post("/auth/login", response_model=dict)
async def login(credentials: UserLogin):
    """User login endpoint"""
    return {
        "message": "Login endpoint - Coming soon!",
        "username": credentials.username
    }

@app.get("/contracts", response_model=dict)
async def get_contracts():
    """Get contracts endpoint"""
    return {
        "message": "Contracts endpoint - Coming soon!",
        "contracts": []
    }

@app.post("/contracts/upload", response_model=dict)
async def upload_contract():
    """Upload contract endpoint"""
    return {
        "message": "Upload endpoint - Coming soon!"
    }

@app.post("/query", response_model=dict)
async def query_contracts():
    """Query contracts endpoint"""
    return {
        "message": "Query endpoint - Coming soon!"
    }

# Error handlers
@app.exception_handler(404)
async def not_found_handler(request, exc):
    return {"error": "Endpoint not found", "status_code": 404}

@app.exception_handler(500)
async def internal_error_handler(request, exc):
    return {"error": "Internal server error", "status_code": 500}

if __name__ == "__main__":
    print("🚀 Starting Contract Management SaaS Backend...")
    print("📍 Server: http://localhost:8000")
    print("📚 API Docs: http://localhost:8000/docs")
    print("🔧 Interactive: http://localhost:8000/redoc")
    print("=" * 50)
    
    uvicorn.run(
        "working_main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
