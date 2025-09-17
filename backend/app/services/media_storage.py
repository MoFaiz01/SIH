import os
import uuid
from typing import Optional, BinaryIO
from datetime import timedelta
from minio import Minio
from minio.error import S3Error
import boto3
from botocore.exceptions import ClientError
from PIL import Image
import io
from ..core.config import settings

class MediaStorageService:
    """Service for handling media file storage (MinIO/S3)"""
    
    def __init__(self):
        self.storage_type = getattr(settings, 'storage_type', 'local')  # local, minio, s3
        
        if self.storage_type == 'minio':
            self.client = Minio(
                settings.minio_endpoint,
                access_key=settings.minio_access_key,
                secret_key=settings.minio_secret_key,
                secure=settings.minio_secure
            )
            self.bucket_name = settings.minio_bucket_name
            self._ensure_bucket_exists()
            
        elif self.storage_type == 's3':
            self.client = boto3.client(
                's3',
                aws_access_key_id=settings.aws_access_key_id,
                aws_secret_access_key=settings.aws_secret_access_key,
                region_name=settings.aws_region
            )
            self.bucket_name = settings.s3_bucket_name
            
        else:
            # Local storage
            self.upload_dir = getattr(settings, 'upload_dir', './uploads')
            os.makedirs(self.upload_dir, exist_ok=True)
    
    def _ensure_bucket_exists(self):
        """Ensure MinIO bucket exists"""
        try:
            if not self.client.bucket_exists(self.bucket_name):
                self.client.make_bucket(self.bucket_name)
                print(f"Created bucket: {self.bucket_name}")
        except S3Error as e:
            print(f"Error creating bucket: {e}")
    
    def _generate_filename(self, original_filename: str, folder: str = "") -> str:
        """Generate unique filename"""
        file_extension = os.path.splitext(original_filename)[1].lower()
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        
        if folder:
            return f"{folder}/{unique_filename}"
        return unique_filename
    
    def _optimize_image(self, image_data: bytes, max_size: tuple = (1920, 1080), quality: int = 85) -> bytes:
        """Optimize image size and quality"""
        try:
            with Image.open(io.BytesIO(image_data)) as img:
                # Convert to RGB if necessary
                if img.mode in ('RGBA', 'P'):
                    img = img.convert('RGB')
                
                # Resize if too large
                img.thumbnail(max_size, Image.Resampling.LANCZOS)
                
                # Save optimized image
                output = io.BytesIO()
                img.save(output, format='JPEG', quality=quality, optimize=True)
                return output.getvalue()
                
        except Exception as e:
            print(f"Image optimization error: {e}")
            return image_data
    
    async def upload_image(
        self, 
        file_data: bytes, 
        filename: str, 
        folder: str = "images",
        optimize: bool = True
    ) -> Optional[str]:
        """Upload image file"""
        try:
            # Optimize image if requested
            if optimize:
                file_data = self._optimize_image(file_data)
            
            unique_filename = self._generate_filename(filename, folder)
            
            if self.storage_type == 'minio':
                self.client.put_object(
                    self.bucket_name,
                    unique_filename,
                    io.BytesIO(file_data),
                    length=len(file_data),
                    content_type='image/jpeg'
                )
                return unique_filename
                
            elif self.storage_type == 's3':
                self.client.put_object(
                    Bucket=self.bucket_name,
                    Key=unique_filename,
                    Body=file_data,
                    ContentType='image/jpeg'
                )
                return unique_filename
                
            else:
                # Local storage
                file_path = os.path.join(self.upload_dir, unique_filename)
                os.makedirs(os.path.dirname(file_path), exist_ok=True)
                
                with open(file_path, 'wb') as f:
                    f.write(file_data)
                return unique_filename
                
        except Exception as e:
            print(f"Upload error: {e}")
            return None
    
    async def upload_audio(
        self, 
        file_data: bytes, 
        filename: str, 
        folder: str = "audio"
    ) -> Optional[str]:
        """Upload audio file (voice notes)"""
        try:
            unique_filename = self._generate_filename(filename, folder)
            
            if self.storage_type == 'minio':
                self.client.put_object(
                    self.bucket_name,
                    unique_filename,
                    io.BytesIO(file_data),
                    length=len(file_data),
                    content_type='audio/mpeg'
                )
                return unique_filename
                
            elif self.storage_type == 's3':
                self.client.put_object(
                    Bucket=self.bucket_name,
                    Key=unique_filename,
                    Body=file_data,
                    ContentType='audio/mpeg'
                )
                return unique_filename
                
            else:
                # Local storage
                file_path = os.path.join(self.upload_dir, unique_filename)
                os.makedirs(os.path.dirname(file_path), exist_ok=True)
                
                with open(file_path, 'wb') as f:
                    f.write(file_data)
                return unique_filename
                
        except Exception as e:
            print(f"Audio upload error: {e}")
            return None
    
    def get_file_url(self, filename: str) -> Optional[str]:
        """Get URL for accessing file"""
        if not filename:
            return None
            
        if self.storage_type == 'minio':
            try:
                # Generate presigned URL valid for 7 days
                url = self.client.presigned_get_object(
                    self.bucket_name, 
                    filename, 
                    expires=timedelta(days=7)
                )
                return url
            except S3Error:
                return None
                
        elif self.storage_type == 's3':
            try:
                url = self.client.generate_presigned_url(
                    'get_object',
                    Params={'Bucket': self.bucket_name, 'Key': filename},
                    ExpiresIn=7*24*3600  # 7 days
                )
                return url
            except ClientError:
                return None
                
        else:
            # Local storage - return relative path
            return f"/uploads/{filename}"
    
    def delete_file(self, filename: str) -> bool:
        """Delete file from storage"""
        if not filename:
            return False
            
        try:
            if self.storage_type == 'minio':
                self.client.remove_object(self.bucket_name, filename)
                return True
                
            elif self.storage_type == 's3':
                self.client.delete_object(Bucket=self.bucket_name, Key=filename)
                return True
                
            else:
                # Local storage
                file_path = os.path.join(self.upload_dir, filename)
                if os.path.exists(file_path):
                    os.remove(file_path)
                    return True
                return False
                
        except Exception as e:
            print(f"Delete error: {e}")
            return False
    
    def get_file_info(self, filename: str) -> Optional[dict]:
        """Get file information"""
        if not filename:
            return None
            
        try:
            if self.storage_type == 'minio':
                obj = self.client.stat_object(self.bucket_name, filename)
                return {
                    'filename': filename,
                    'size': obj.size,
                    'last_modified': obj.last_modified,
                    'content_type': obj.content_type
                }
                
            elif self.storage_type == 's3':
                obj = self.client.head_object(Bucket=self.bucket_name, Key=filename)
                return {
                    'filename': filename,
                    'size': obj['ContentLength'],
                    'last_modified': obj['LastModified'],
                    'content_type': obj['ContentType']
                }
                
            else:
                # Local storage
                file_path = os.path.join(self.upload_dir, filename)
                if os.path.exists(file_path):
                    stat = os.stat(file_path)
                    return {
                        'filename': filename,
                        'size': stat.st_size,
                        'last_modified': stat.st_mtime
                    }
                return None
                
        except Exception as e:
            print(f"File info error: {e}")
            return None


# Create global instance
media_storage = MediaStorageService()


def get_media_storage() -> MediaStorageService:
    """Get media storage service instance"""
    return media_storage
