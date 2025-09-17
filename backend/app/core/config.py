from pydantic_settings import BaseSettings
from typing import Optional
import os

class Settings(BaseSettings):
    # Database Configuration
    database_url: str = "postgresql://samadhan_user:samadhan_pass@localhost:5432/samadhan_db"
    database_host: str = "localhost"
    database_port: int = 5432
    database_name: str = "samadhan_db"
    database_user: str = "samadhan_user"
    database_password: str = "samadhan_pass"
    
    # PostGIS Configuration
    enable_postgis: bool = True
    postgis_version: str = "3.3"
    
    # Test Database (for testing)
    test_database_url: Optional[str] = None
    
    # JWT
    secret_key: str = "your-super-secret-jwt-key-change-this-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    # Email
    smtp_server: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_username: str = ""
    smtp_password: str = ""
    from_email: str = ""
    
    # Media Storage Configuration
    storage_type: str = "local"  # local, minio, s3
    upload_dir: str = "../uploads"
    max_file_size: int = 10485760  # 10MB
    
    # MinIO Configuration
    minio_endpoint: str = "localhost:9000"
    minio_access_key: str = "minioadmin"
    minio_secret_key: str = "minioadmin"
    minio_bucket_name: str = "samadhan-uploads"
    minio_secure: bool = False
    
    # AWS S3 Configuration
    aws_access_key_id: str = ""
    aws_secret_access_key: str = ""
    aws_region: str = "us-east-1"
    s3_bucket_name: str = "samadhan-uploads"
    
    # Admin
    admin_email: str = "admin@samadhan.com"
    admin_password: str = "admin123"
    
    # API
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    debug: bool = True
    
    # Redis
    redis_url: str = "redis://localhost:6379/0"
    
    class Config:
        env_file = ".env"
        case_sensitive = False

# Create settings instance
settings = Settings()

# Ensure upload directory exists
os.makedirs(settings.upload_dir, exist_ok=True)
