#!/usr/bin/env python3
"""
Script to create an admin user for testing
"""
import sys
import os

# Add the current directory to Python path to import app modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, create_tables
from app.models import User
from app.core.security import get_password_hash
from datetime import datetime

def create_admin_user():
    """Create a default admin user for testing"""
    create_tables()
    
    db = SessionLocal()
    try:
        # Check if admin user already exists
        existing_admin = db.query(User).filter(User.email == "admin@lokdrishti.com").first()
        
        if existing_admin:
            print("Admin user already exists!")
            print(f"Email: {existing_admin.email}")
            print(f"Is Admin: {existing_admin.is_admin}")
            print(f"Is Active: {existing_admin.is_active}")
            return
        
        # Create admin user
        admin_user = User(
            email="admin@lokdrishti.com",
            full_name="Lok Drishti Admin",
            hashed_password=get_password_hash("admin123"),
            is_admin=True,
            is_staff=True,
            is_active=True,
            is_verified=True,
            created_at=datetime.utcnow()
        )
        
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        
        print("✅ Admin user created successfully!")
        print(f"Email: {admin_user.email}")
        print(f"Password: admin123")
        print(f"Name: {admin_user.full_name}")
        print(f"Is Admin: {admin_user.is_admin}")
        print(f"User ID: {admin_user.id}")
        
    except Exception as e:
        print(f"❌ Error creating admin user: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_admin_user()