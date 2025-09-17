#!/usr/bin/env python3
"""
Script to add sample Indian users with realistic names and locations
"""
import sys
import os
from datetime import datetime, timedelta
import random

# Add the current directory to Python path to import app modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, create_tables
from app.models import User
from app.core.security import get_password_hash

def create_indian_users():
    """Create sample Indian users with realistic names and locations"""
    create_tables()
    
    db = SessionLocal()
    try:
        # Sample Indian user data with diverse names and locations
        indian_users = [
            # Mumbai Users
            {
                "email": "priya.sharma@gmail.com",
                "full_name": "Priya Sharma",
                "phone": "+91 9876543210",
                "city": "Mumbai",
                "state": "Maharashtra",
                "address": "Apartment 5B, Shanti Nagar, Bandra West",
                "pincode": "400050",
                "is_staff": False,
                "is_verified": True
            },
            {
                "email": "rajesh.patel@rediffmail.com",
                "full_name": "Rajesh Patel",
                "phone": "+91 9876543211",
                "city": "Mumbai",
                "state": "Maharashtra", 
                "address": "302, Andheri Heights, Andheri East",
                "pincode": "400069",
                "is_staff": True,
                "is_verified": True
            },
            
            # Delhi Users
            {
                "email": "amit.singh@yahoo.com",
                "full_name": "Amit Singh",
                "phone": "+91 9876543212",
                "city": "New Delhi",
                "state": "Delhi",
                "address": "House No. 45, Lajpat Nagar IV",
                "pincode": "110024",
                "is_staff": False,
                "is_verified": True
            },
            {
                "email": "neha.gupta@gmail.com",
                "full_name": "Neha Gupta",
                "phone": "+91 9876543213",
                "city": "New Delhi",
                "state": "Delhi",
                "address": "Block C-27, Janakpuri",
                "pincode": "110058",
                "is_staff": True,
                "is_verified": True
            },
            
            # Bangalore Users
            {
                "email": "suresh.reddy@techmail.com",
                "full_name": "Suresh Reddy",
                "phone": "+91 9876543214",
                "city": "Bangalore",
                "state": "Karnataka",
                "address": "#204, Brigade Millennium, JP Nagar",
                "pincode": "560078",
                "is_staff": False,
                "is_verified": True
            },
            {
                "email": "lakshmi.nair@infosys.com",
                "full_name": "Lakshmi Nair",
                "phone": "+91 9876543215",
                "city": "Bangalore",
                "state": "Karnataka",
                "address": "Flat 3A, Electronic City Phase 1",
                "pincode": "560100",
                "is_staff": True,
                "is_verified": True
            },
            
            # Chennai Users
            {
                "email": "murugan.k@tcs.com",
                "full_name": "K. Murugan",
                "phone": "+91 9876543216",
                "city": "Chennai",
                "state": "Tamil Nadu",
                "address": "No. 12, Anna Nagar West Extension",
                "pincode": "600101",
                "is_staff": False,
                "is_verified": True
            },
            {
                "email": "divya.krishnan@gmail.com",
                "full_name": "Divya Krishnan",
                "phone": "+91 9876543217",
                "city": "Chennai",
                "state": "Tamil Nadu",
                "address": "Old No. 45, New No. 78, T. Nagar",
                "pincode": "600017",
                "is_staff": True,
                "is_verified": True
            },
            
            # Kolkata Users
            {
                "email": "sourav.das@gmail.com",
                "full_name": "Sourav Das",
                "phone": "+91 9876543218",
                "city": "Kolkata",
                "state": "West Bengal",
                "address": "Flat 4C, Salt Lake City, Sector V",
                "pincode": "700091",
                "is_staff": False,
                "is_verified": True
            },
            {
                "email": "anita.roy@wipro.com",
                "full_name": "Anita Roy",
                "phone": "+91 9876543219",
                "city": "Kolkata",
                "state": "West Bengal",
                "address": "23B, Park Street",
                "pincode": "700016",
                "is_staff": True,
                "is_verified": True
            },
            
            # Pune Users
            {
                "email": "vikram.joshi@gmail.com",
                "full_name": "Vikram Joshi",
                "phone": "+91 9876543220",
                "city": "Pune",
                "state": "Maharashtra",
                "address": "Bungalow No. 15, Koregaon Park",
                "pincode": "411001",
                "is_staff": False,
                "is_verified": True
            },
            {
                "email": "pooja.kulkarni@infosys.com",
                "full_name": "Pooja Kulkarni",
                "phone": "+91 9876543221",
                "city": "Pune",
                "state": "Maharashtra",
                "address": "Flat B-302, Hinjewadi Phase 2",
                "pincode": "411057",
                "is_staff": True,
                "is_verified": True
            },
            
            # Hyderabad Users
            {
                "email": "ravi.kumar@microsoft.com",
                "full_name": "Ravi Kumar",
                "phone": "+91 9876543222",
                "city": "Hyderabad",
                "state": "Telangana",
                "address": "Villa No. 123, Gachibowli",
                "pincode": "500032",
                "is_staff": False,
                "is_verified": True
            },
            {
                "email": "swathi.reddy@gmail.com",
                "full_name": "Swathi Reddy",
                "phone": "+91 9876543223",
                "city": "Hyderabad",
                "state": "Telangana",
                "address": "Flat 2B, Jubilee Hills",
                "pincode": "500033",
                "is_staff": True,
                "is_verified": True
            },
            
            # Ahmedabad Users
            {
                "email": "kiran.shah@gmail.com",
                "full_name": "Kiran Shah",
                "phone": "+91 9876543224",
                "city": "Ahmedabad",
                "state": "Gujarat",
                "address": "501, Satellite Road",
                "pincode": "380015",
                "is_staff": False,
                "is_verified": True
            },
            {
                "email": "meera.dave@tcs.com",
                "full_name": "Meera Dave",
                "phone": "+91 9876543225",
                "city": "Ahmedabad",
                "state": "Gujarat",
                "address": "Bungalow 7, Vastrapur",
                "pincode": "380015",
                "is_staff": True,
                "is_verified": True
            },
            
            # Jaipur Users
            {
                "email": "rajesh.agarwal@gmail.com",
                "full_name": "Rajesh Agarwal",
                "phone": "+91 9876543226",
                "city": "Jaipur",
                "state": "Rajasthan",
                "address": "H.No. 123, Malviya Nagar",
                "pincode": "302017",
                "is_staff": False,
                "is_verified": True
            },
            {
                "email": "sunita.sharma@gmail.com",
                "full_name": "Sunita Sharma",
                "phone": "+91 9876543227",
                "city": "Jaipur",
                "state": "Rajasthan",
                "address": "201, C-Scheme",
                "pincode": "302001",
                "is_staff": True,
                "is_verified": True
            },
            
            # Kochi Users
            {
                "email": "jose.philip@gmail.com",
                "full_name": "Jose Philip",
                "phone": "+91 9876543228",
                "city": "Kochi",
                "state": "Kerala",
                "address": "TC 12/456, Marine Drive",
                "pincode": "682031",
                "is_staff": False,
                "is_verified": True
            },
            {
                "email": "maya.menon@gmail.com",
                "full_name": "Maya Menon",
                "phone": "+91 9876543229",
                "city": "Kochi",
                "state": "Kerala",
                "address": "Apartment 4A, Kakkanad",
                "pincode": "682037",
                "is_staff": True,
                "is_verified": True
            }
        ]

        # Check if users already exist
        existing_count = db.query(User).filter(User.email != "admin@lokdrishti.com").count()
        if existing_count >= len(indian_users):
            print(f"Indian users already exist! Found {existing_count} users in database.")
            return

        # Create Indian users
        created_count = 0
        default_password = get_password_hash("user123")  # Default password for all users
        
        for user_data in indian_users:
            # Check if user already exists
            existing_user = db.query(User).filter(User.email == user_data["email"]).first()
            if existing_user:
                continue

            # Create random last login within last 30 days
            last_login = datetime.now() - timedelta(days=random.randint(1, 30))
            
            user = User(
                email=user_data["email"],
                hashed_password=default_password,
                full_name=user_data["full_name"],
                phone=user_data["phone"],
                city=user_data["city"],
                state=user_data["state"],
                address=user_data["address"],
                pincode=user_data["pincode"],
                is_staff=user_data["is_staff"],
                is_verified=user_data["is_verified"],
                is_active=True,
                last_login=last_login
            )
            
            db.add(user)
            created_count += 1

        db.commit()
        
        if created_count > 0:
            print(f"✅ Created {created_count} Indian users!")
            print("👥 Users from cities: Mumbai, Delhi, Bangalore, Chennai, Kolkata, Pune, Hyderabad, Ahmedabad, Jaipur, Kochi")
            print("🔑 Default password for all users: 'user123'")
            print("📋 Mix of regular users and staff members created")
        else:
            print("ℹ️  All Indian users already exist in the database")
        
    except Exception as e:
        print(f"❌ Error creating Indian users: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_indian_users()