from pydantic_settings import BaseSettings
from typing import List
import os

class Settings(BaseSettings):
    # Database
    database_url: str = "postgresql://username:password@localhost:5432/contract_db"
    database_host: str = "localhost"
    database_port: int = 5432
    database_name: str = "contract_db"
    database_user: str = "username"
    database_password: str = "password"
    
    # JWT
    secret_key: str = "your-super-secret-key-change-this-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    # File Upload
    upload_dir: str = "./uploads"
    max_file_size: int = 10485760  # 10MB
    allowed_extensions: List[str] = ["pdf", "txt", "docx"]
    
    # Mock LlamaCloud
    mock_embedding_dimension: int = 1536
    mock_chunk_size: int = 500
    mock_chunk_overlap: int = 50
    
    # CORS
    cors_origins: List[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]
    
    # Environment
    environment: str = "development"
    log_level: str = "INFO"
    
    class Config:
        env_file = ".env"
        case_sensitive = False

# Create settings instance
settings = Settings()

# Ensure upload directory exists
os.makedirs(settings.upload_dir, exist_ok=True)
