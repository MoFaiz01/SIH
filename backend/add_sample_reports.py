#!/usr/bin/env python3
"""
Script to add sample reports with location data for map testing
"""
import sys
import os

# Add the current directory to Python path to import app modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, create_tables
from app.models import User, Report
from app.models.report import ReportStatus, ReportPriority
from datetime import datetime

def create_sample_reports():
    """Create sample reports with location data for map testing"""
    create_tables()
    
    db = SessionLocal()
    try:
        # Get or create admin user for the reports
        admin_user = db.query(User).filter(User.email == "admin@lokdrishti.com").first()
        if not admin_user:
            print("❌ Admin user not found. Please create admin user first.")
            return

        # Sample report data with diverse Indian cities and realistic issues
        sample_reports = [
            # Delhi Reports
            {
                "title": "Broken Street Light at CP",
                "description": "The street light near Gate 2 of Connaught Place has been broken for 3 days. Causing safety issues for pedestrians at night.",
                "category": "Infrastructure",
                "latitude": 28.6315, 
                "longitude": 77.2167,
                "address": "Connaught Place, Gate 2, New Delhi",
                "status": ReportStatus.SUBMITTED,
                "priority": ReportPriority.HIGH
            },
            {
                "title": "Monsoon Waterlogging in Dwarka",
                "description": "Heavy waterlogging during monsoon making roads impassable. Poor drainage system causing daily traffic jams.",
                "category": "Drainage",
                "latitude": 28.5921,
                "longitude": 77.0460,
                "address": "Dwarka Sector 12, New Delhi",
                "status": ReportStatus.ACKNOWLEDGED,
                "priority": ReportPriority.CRITICAL
            },
            
            # Mumbai Reports
            {
                "title": "Railway Platform Overcrowding at Dadar",
                "description": "Severe overcrowding during peak hours at Dadar station platform. Safety concern for daily commuters.",
                "category": "Public Transport",
                "latitude": 19.0186,
                "longitude": 72.8428,
                "address": "Dadar Railway Station, Mumbai",
                "status": ReportStatus.IN_PROGRESS,
                "priority": ReportPriority.HIGH
            },
            {
                "title": "Slum Area Sanitation Issue",
                "description": "Open sewage and lack of proper toilets in Dharavi area affecting public health.",
                "category": "Sanitation",
                "latitude": 19.0427,
                "longitude": 72.8569,
                "address": "Dharavi, Mumbai",
                "status": ReportStatus.SUBMITTED,
                "priority": ReportPriority.CRITICAL
            },
            
            # Bangalore Reports
            {
                "title": "Traffic Chaos at Silk Board Junction",
                "description": "Daily traffic jams lasting 2+ hours at Silk Board. Poor signal timing and road planning.",
                "category": "Traffic Management",
                "latitude": 12.9172,
                "longitude": 77.6226,
                "address": "Silk Board Junction, Bangalore",
                "status": ReportStatus.IN_PROGRESS,
                "priority": ReportPriority.HIGH
            },
            {
                "title": "Garbage Collection Irregular in HSR Layout",
                "description": "BBMP garbage collection has been irregular for 2 weeks. Waste accumulating on streets.",
                "category": "Waste Management",
                "latitude": 12.9116,
                "longitude": 77.6412,
                "address": "HSR Layout Sector 1, Bangalore",
                "status": ReportStatus.ACKNOWLEDGED,
                "priority": ReportPriority.MEDIUM
            },
            
            # Chennai Reports
            {
                "title": "Power Outage in T. Nagar",
                "description": "Frequent power cuts during summer affecting businesses and residents in T. Nagar commercial area.",
                "category": "Power Supply",
                "latitude": 13.0418,
                "longitude": 80.2341,
                "address": "T. Nagar, Chennai",
                "status": ReportStatus.SUBMITTED,
                "priority": ReportPriority.HIGH
            },
            {
                "title": "Marina Beach Cleanliness Issue",
                "description": "Plastic waste and litter accumulating on Marina Beach affecting tourism and marine life.",
                "category": "Environmental",
                "latitude": 13.0487,
                "longitude": 80.2785,
                "address": "Marina Beach, Chennai",
                "status": ReportStatus.RESOLVED,
                "priority": ReportPriority.MEDIUM
            },
            
            # Kolkata Reports
            {
                "title": "Potholes on Park Street",
                "description": "Multiple deep potholes on Park Street causing vehicle damage and traffic slow-down.",
                "category": "Road Maintenance",
                "latitude": 22.5554,
                "longitude": 88.3531,
                "address": "Park Street, Kolkata",
                "status": ReportStatus.ACKNOWLEDGED,
                "priority": ReportPriority.HIGH
            },
            {
                "title": "Tram Service Disruption",
                "description": "Tram services irregular on Rashbehari-Esplanade route affecting daily commuters.",
                "category": "Public Transport",
                "latitude": 22.5196,
                "longitude": 88.3629,
                "address": "Rashbehari Avenue, Kolkata",
                "status": ReportStatus.IN_PROGRESS,
                "priority": ReportPriority.MEDIUM
            },
            
            # Pune Reports
            {
                "title": "Auto Rickshaw Overcharging at Station",
                "description": "Auto rickshaw drivers near Pune Railway Station demanding fare above meter rates.",
                "category": "Public Transport",
                "latitude": 18.5292,
                "longitude": 73.8744,
                "address": "Pune Railway Station, Pune",
                "status": ReportStatus.SUBMITTED,
                "priority": ReportPriority.LOW
            },
            {
                "title": "Water Shortage in Kothrud",
                "description": "Irregular water supply in Kothrud area. PMC tankers insufficient for the demand.",
                "category": "Water Supply",
                "latitude": 18.5074,
                "longitude": 73.8077,
                "address": "Kothrud, Pune",
                "status": ReportStatus.IN_PROGRESS,
                "priority": ReportPriority.HIGH
            },
            
            # Hyderabad Reports
            {
                "title": "Metro Construction Dust Pollution",
                "description": "Heavy dust from ongoing Metro construction affecting residents and causing respiratory issues.",
                "category": "Environmental",
                "latitude": 17.4065,
                "longitude": 78.4772,
                "address": "Gachibowli, Hyderabad",
                "status": ReportStatus.ACKNOWLEDGED,
                "priority": ReportPriority.MEDIUM
            },
            {
                "title": "Stray Dog Menace in Jubilee Hills",
                "description": "Increasing number of stray dogs in residential areas causing safety concerns for children.",
                "category": "Animal Control",
                "latitude": 17.4239,
                "longitude": 78.4089,
                "address": "Jubilee Hills, Hyderabad",
                "status": ReportStatus.SUBMITTED,
                "priority": ReportPriority.MEDIUM
            },
            
            # Ahmedabad Reports
            {
                "title": "BRTS Bus Service Irregular",
                "description": "BRTS buses running behind schedule causing inconvenience to office goers.",
                "category": "Public Transport",
                "latitude": 23.0225,
                "longitude": 72.5714,
                "address": "SG Highway, Ahmedabad",
                "status": ReportStatus.IN_PROGRESS,
                "priority": ReportPriority.MEDIUM
            }
        ]

        # Check if reports already exist
        existing_count = db.query(Report).count()
        if existing_count >= len(sample_reports):
            print(f"Sample reports already exist! Found {existing_count} reports in database.")
            return

        # Create sample reports
        created_count = 0
        for report_data in sample_reports:
            # Check if similar report exists
            existing_report = db.query(Report).filter(Report.title == report_data["title"]).first()
            if existing_report:
                continue

            report = Report(
                user_id=admin_user.id,
                title=report_data["title"],
                description=report_data["description"],
                category=report_data["category"],
                latitude=report_data["latitude"],
                longitude=report_data["longitude"],
                address=report_data["address"],
                status=report_data["status"],
                priority=report_data["priority"],
                is_verified=True,
                view_count=0,
                upvotes=0,
                downvotes=0
            )
            
            db.add(report)
            created_count += 1

        db.commit()
        
        if created_count > 0:
            print(f"✅ Created {created_count} sample reports with location data!")
            print("📍 Reports are located across major Indian cities:")
            print("   🏛️  Delhi, 🏢 Mumbai, 💻 Bangalore, 🏛️  Chennai")
            print("   🚊 Kolkata, 🎓 Pune, 💎 Hyderabad, 🏭 Ahmedabad")
            print("🗺️  You can now test the Map View feature across India!")
        else:
            print("ℹ️  All sample reports already exist in the database")
        
    except Exception as e:
        print(f"❌ Error creating sample reports: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_sample_reports()