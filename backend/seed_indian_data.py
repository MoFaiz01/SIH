#!/usr/bin/env python3
"""
Comprehensive seed data script for Indian cities, users, departments and reports
"""
import sys
import os
from datetime import datetime, timedelta
import random

# Add the current directory to Python path to import app modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, create_tables
from app.models import User, Department, Report
from app.models.report import ReportStatus, ReportPriority
from app.core.security import get_password_hash

# Indian-specific report categories
INDIAN_REPORT_CATEGORIES = [
    "Road Maintenance", "Monsoon Drainage", "Power Supply", "Water Supply",
    "Waste Management", "Public Transport", "Traffic Management", "Sanitation",
    "Street Lighting", "Public Facilities", "Environmental", "Animal Control",
    "Infrastructure", "Urban Planning", "Heritage Conservation", "Coastal Management",
    "Auto Rickshaw Issues", "Metro/Railway Issues", "Slum Development", 
    "Industrial Pollution", "Noise Pollution", "Market Management", "Public Health",
    "Emergency Services", "Digital Services", "Tourism Infrastructure"
]

def create_comprehensive_indian_data():
    """Create comprehensive Indian data including users, departments, and reports"""
    print("🇮🇳 Creating comprehensive Indian data for Lok Drishti...")
    print("=" * 60)
    
    create_tables()
    db = SessionLocal()
    
    try:
        # Check if admin user exists first
        admin_user = db.query(User).filter(User.email == "admin@lokdrishti.com").first()
        if not admin_user:
            print("❌ Admin user not found. Creating admin user first...")
            admin_user = User(
                email="admin@lokdrishti.com",
                hashed_password=get_password_hash("admin123"),
                full_name="System Administrator",
                phone="+91-11-12345678",
                city="New Delhi",
                state="Delhi",
                address="Government Office, New Delhi",
                pincode="110001",
                is_admin=True,
                is_staff=True,
                is_verified=True,
                is_active=True
            )
            db.add(admin_user)
            db.commit()
            print("✅ Admin user created successfully!")

        # 1. Create Indian Departments
        print("\n1️⃣  Creating Indian Government Departments...")
        departments_data = [
            {
                "name": "Municipal Corporation of Delhi (MCD)",
                "description": "Delhi municipal corporation responsible for civic infrastructure, sanitation, water supply, and public facilities",
                "email": "complaints@mcdonline.gov.in",
                "phone": "+91-11-23221122",
                "head_name": "Commissioner MCD",
                "keywords": "street lighting,garbage,sanitation,water supply,road maintenance,public facilities,monsoon drainage"
            },
            {
                "name": "Brihanmumbai Municipal Corporation (BMC)",
                "description": "Mumbai's municipal corporation handling urban infrastructure, health services, and civic amenities",
                "email": "complaints@mcgm.gov.in",
                "phone": "+91-22-22621100",
                "head_name": "Municipal Commissioner",
                "keywords": "monsoon drainage,waste management,slum development,public transport,traffic management,public health"
            },
            {
                "name": "Bruhat Bengaluru Mahanagara Palike (BBMP)",
                "description": "Bangalore's civic body responsible for municipal services and urban development",
                "email": "complaints@bbmp.gov.in",
                "phone": "+91-80-22221100",
                "head_name": "BBMP Commissioner",
                "keywords": "waste management,road maintenance,public facilities,street lighting,monsoon drainage"
            },
            {
                "name": "Greater Chennai Corporation",
                "description": "Chennai's municipal corporation managing civic services and urban infrastructure",
                "email": "complaints@chennaicorporation.gov.in",
                "phone": "+91-44-25619516",
                "head_name": "Corporation Commissioner",
                "keywords": "coastal management,power supply,water supply,road maintenance,waste management"
            },
            {
                "name": "Kolkata Municipal Corporation (KMC)",
                "description": "Kolkata's municipal body for civic services and urban management",
                "email": "complaints@kmcgov.in",
                "phone": "+91-33-22831100",
                "head_name": "Mayor of Kolkata",
                "keywords": "public transport,road maintenance,heritage conservation,waste management"
            },
            {
                "name": "Pune Municipal Corporation (PMC)",
                "description": "Pune's civic body managing municipal services and infrastructure",
                "email": "complaints@pmc.gov.in",
                "phone": "+91-20-26123456",
                "head_name": "PMC Commissioner",
                "keywords": "auto rickshaw issues,water supply,traffic management,waste management,road maintenance"
            }
        ]
        
        created_depts = 0
        for dept_data in departments_data:
            existing = db.query(Department).filter(Department.name == dept_data["name"]).first()
            if not existing:
                dept = Department(**dept_data, is_active=True)
                db.add(dept)
                created_depts += 1
        
        db.commit()
        print(f"✅ Created {created_depts} departments")

        # 2. Create Indian Users
        print("\n2️⃣  Creating Indian Users...")
        users_data = [
            # Mumbai Users
            {"email": "priya.sharma@gmail.com", "full_name": "Priya Sharma", "phone": "+91 9876543210", "city": "Mumbai", "state": "Maharashtra", "is_staff": False},
            {"email": "rajesh.patel@rediffmail.com", "full_name": "Rajesh Patel", "phone": "+91 9876543211", "city": "Mumbai", "state": "Maharashtra", "is_staff": True},
            
            # Delhi Users  
            {"email": "amit.singh@yahoo.com", "full_name": "Amit Singh", "phone": "+91 9876543212", "city": "New Delhi", "state": "Delhi", "is_staff": False},
            {"email": "neha.gupta@gmail.com", "full_name": "Neha Gupta", "phone": "+91 9876543213", "city": "New Delhi", "state": "Delhi", "is_staff": True},
            
            # Bangalore Users
            {"email": "suresh.reddy@techmail.com", "full_name": "Suresh Reddy", "phone": "+91 9876543214", "city": "Bangalore", "state": "Karnataka", "is_staff": False},
            {"email": "lakshmi.nair@infosys.com", "full_name": "Lakshmi Nair", "phone": "+91 9876543215", "city": "Bangalore", "state": "Karnataka", "is_staff": True},
            
            # Chennai Users
            {"email": "murugan.k@tcs.com", "full_name": "K. Murugan", "phone": "+91 9876543216", "city": "Chennai", "state": "Tamil Nadu", "is_staff": False},
            {"email": "divya.krishnan@gmail.com", "full_name": "Divya Krishnan", "phone": "+91 9876543217", "city": "Chennai", "state": "Tamil Nadu", "is_staff": True},
            
            # Kolkata Users
            {"email": "sourav.das@gmail.com", "full_name": "Sourav Das", "phone": "+91 9876543218", "city": "Kolkata", "state": "West Bengal", "is_staff": False},
            {"email": "anita.roy@wipro.com", "full_name": "Anita Roy", "phone": "+91 9876543219", "city": "Kolkata", "state": "West Bengal", "is_staff": True},
            
            # Pune Users
            {"email": "vikram.joshi@gmail.com", "full_name": "Vikram Joshi", "phone": "+91 9876543220", "city": "Pune", "state": "Maharashtra", "is_staff": False},
            {"email": "pooja.kulkarni@infosys.com", "full_name": "Pooja Kulkarni", "phone": "+91 9876543221", "city": "Pune", "state": "Maharashtra", "is_staff": True}
        ]
        
        created_users = 0
        default_password = get_password_hash("user123")
        
        for user_data in users_data:
            existing = db.query(User).filter(User.email == user_data["email"]).first()
            if not existing:
                user = User(
                    **user_data,
                    hashed_password=default_password,
                    is_verified=True,
                    is_active=True,
                    last_login=datetime.now() - timedelta(days=random.randint(1, 30)),
                    address=f"Sample Address, {user_data['city']}",
                    pincode=f"{random.randint(100000, 999999)}"
                )
                db.add(user)
                created_users += 1
        
        db.commit()
        print(f"✅ Created {created_users} users")

        # 3. Create Diverse Indian Reports
        print("\n3️⃣  Creating Indian Reports with diverse categories...")
        reports_data = [
            # Delhi Reports
            {
                "title": "Broken Street Light at CP",
                "description": "The street light near Gate 2 of Connaught Place has been broken for 3 days. Causing safety issues for pedestrians at night.",
                "category": "Street Lighting",
                "latitude": 28.6315, "longitude": 77.2167,
                "address": "Connaught Place, Gate 2, New Delhi",
                "status": ReportStatus.SUBMITTED, "priority": ReportPriority.HIGH
            },
            {
                "title": "Monsoon Waterlogging in Dwarka",
                "description": "Heavy waterlogging during monsoon making roads impassable. Poor drainage system causing daily traffic jams.",
                "category": "Monsoon Drainage",
                "latitude": 28.5921, "longitude": 77.0460,
                "address": "Dwarka Sector 12, New Delhi",
                "status": ReportStatus.ACKNOWLEDGED, "priority": ReportPriority.CRITICAL
            },
            
            # Mumbai Reports
            {
                "title": "Railway Platform Overcrowding at Dadar",
                "description": "Severe overcrowding during peak hours at Dadar station platform. Safety concern for daily commuters.",
                "category": "Metro/Railway Issues",
                "latitude": 19.0186, "longitude": 72.8428,
                "address": "Dadar Railway Station, Mumbai",
                "status": ReportStatus.IN_PROGRESS, "priority": ReportPriority.HIGH
            },
            {
                "title": "Slum Area Sanitation Issue",
                "description": "Open sewage and lack of proper toilets in Dharavi area affecting public health.",
                "category": "Slum Development",
                "latitude": 19.0427, "longitude": 72.8569,
                "address": "Dharavi, Mumbai",
                "status": ReportStatus.SUBMITTED, "priority": ReportPriority.CRITICAL
            },
            
            # Bangalore Reports
            {
                "title": "Traffic Chaos at Silk Board Junction",
                "description": "Daily traffic jams lasting 2+ hours at Silk Board. Poor signal timing and road planning.",
                "category": "Traffic Management",
                "latitude": 12.9172, "longitude": 77.6226,
                "address": "Silk Board Junction, Bangalore",
                "status": ReportStatus.IN_PROGRESS, "priority": ReportPriority.HIGH
            },
            {
                "title": "Irregular Garbage Collection in HSR Layout",
                "description": "BBMP garbage collection has been irregular for 2 weeks. Waste accumulating on streets.",
                "category": "Waste Management",
                "latitude": 12.9116, "longitude": 77.6412,
                "address": "HSR Layout Sector 1, Bangalore",
                "status": ReportStatus.ACKNOWLEDGED, "priority": ReportPriority.MEDIUM
            },
            
            # Chennai Reports
            {
                "title": "Power Outage in T. Nagar",
                "description": "Frequent power cuts during summer affecting businesses and residents in T. Nagar commercial area.",
                "category": "Power Supply",
                "latitude": 13.0418, "longitude": 80.2341,
                "address": "T. Nagar, Chennai",
                "status": ReportStatus.SUBMITTED, "priority": ReportPriority.HIGH
            },
            {
                "title": "Marina Beach Cleanliness Issue",
                "description": "Plastic waste and litter accumulating on Marina Beach affecting tourism and marine life.",
                "category": "Coastal Management",
                "latitude": 13.0487, "longitude": 80.2785,
                "address": "Marina Beach, Chennai",
                "status": ReportStatus.RESOLVED, "priority": ReportPriority.MEDIUM
            },
            
            # Kolkata Reports
            {
                "title": "Potholes on Park Street",
                "description": "Multiple deep potholes on Park Street causing vehicle damage and traffic slow-down.",
                "category": "Road Maintenance",
                "latitude": 22.5554, "longitude": 88.3531,
                "address": "Park Street, Kolkata",
                "status": ReportStatus.ACKNOWLEDGED, "priority": ReportPriority.HIGH
            },
            {
                "title": "Tram Service Disruption",
                "description": "Tram services irregular on Rashbehari-Esplanade route affecting daily commuters.",
                "category": "Public Transport",
                "latitude": 22.5196, "longitude": 88.3629,
                "address": "Rashbehari Avenue, Kolkata",
                "status": ReportStatus.IN_PROGRESS, "priority": ReportPriority.MEDIUM
            },
            
            # Pune Reports
            {
                "title": "Auto Rickshaw Overcharging at Station",
                "description": "Auto rickshaw drivers near Pune Railway Station demanding fare above meter rates.",
                "category": "Auto Rickshaw Issues",
                "latitude": 18.5292, "longitude": 73.8744,
                "address": "Pune Railway Station, Pune",
                "status": ReportStatus.SUBMITTED, "priority": ReportPriority.LOW
            },
            {
                "title": "Water Shortage in Kothrud",
                "description": "Irregular water supply in Kothrud area. PMC tankers insufficient for the demand.",
                "category": "Water Supply",
                "latitude": 18.5074, "longitude": 73.8077,
                "address": "Kothrud, Pune",
                "status": ReportStatus.IN_PROGRESS, "priority": ReportPriority.HIGH
            }
        ]
        
        created_reports = 0
        users = db.query(User).filter(User.email != "admin@lokdrishti.com").all()
        
        for report_data in reports_data:
            existing = db.query(Report).filter(Report.title == report_data["title"]).first()
            if not existing and users:
                # Assign to random user
                user = random.choice(users)
                report = Report(
                    **report_data,
                    user_id=user.id,
                    is_verified=True,
                    view_count=random.randint(10, 100),
                    upvotes=random.randint(5, 50),
                    downvotes=random.randint(0, 5)
                )
                db.add(report)
                created_reports += 1
        
        db.commit()
        print(f"✅ Created {created_reports} reports with Indian-specific categories")
        
        # Final Summary
        total_users = db.query(User).count()
        total_departments = db.query(Department).count()
        total_reports = db.query(Report).count()
        
        print("\n🎉 INDIAN DATA SEEDING COMPLETED!")
        print("=" * 60)
        print(f"👥 Total Users: {total_users}")
        print(f"🏛️  Total Departments: {total_departments}")
        print(f"📋 Total Reports: {total_reports}")
        print("\n🗺️  COVERAGE:")
        print("   🏙️  Cities: Delhi, Mumbai, Bangalore, Chennai, Kolkata, Pune")
        print("   🏛️  Departments: MCD, BMC, BBMP, Chennai Corp, KMC, PMC")
        print("   📊 Categories: 25+ Indian-specific categories")
        print("\n🔑 LOGIN CREDENTIALS:")
        print("   🔐 Admin: admin@lokdrishti.com / admin123")
        print("   👤 Users: user123 (for all sample users)")
        print("\n🚀 Your Lok Drishti platform is ready with comprehensive Indian data!")
        
    except Exception as e:
        print(f"❌ Error creating Indian data: {e}")
        db.rollback()
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    create_comprehensive_indian_data()