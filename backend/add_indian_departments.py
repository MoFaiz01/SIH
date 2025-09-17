#!/usr/bin/env python3
"""
Script to add Indian government departments with realistic data
"""
import sys
import os

# Add the current directory to Python path to import app modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, create_tables
from app.models import Department

def create_indian_departments():
    """Create Indian government departments with realistic data"""
    create_tables()
    
    db = SessionLocal()
    try:
        # Indian government departments and municipal corporations
        indian_departments = [
            # Central Government Departments
            {
                "name": "Municipal Corporation of Delhi (MCD)",
                "description": "Delhi municipal corporation responsible for civic infrastructure, sanitation, water supply, and public facilities",
                "email": "complaints@mcdonline.gov.in",
                "phone": "+91-11-23221122",
                "head_name": "Commissioner MCD",
                "head_email": "commissioner@mcdonline.gov.in",
                "head_phone": "+91-11-23221100",
                "keywords": "street light,garbage,sanitation,water supply,road,park,public facilities,drainage"
            },
            
            # Mumbai Departments
            {
                "name": "Brihanmumbai Municipal Corporation (BMC)",
                "description": "Mumbai's municipal corporation handling urban infrastructure, health services, and civic amenities",
                "email": "complaints@mcgm.gov.in",
                "phone": "+91-22-22621100",
                "head_name": "Municipal Commissioner",
                "head_email": "commissioner@mcgm.gov.in",
                "head_phone": "+91-22-22621101",
                "keywords": "monsoon,waterlogging,slum,railway,traffic,waste management,public health"
            },
            {
                "name": "Mumbai Police",
                "description": "Law enforcement and traffic management for Mumbai city",
                "email": "complaints@mumbaipolice.gov.in",
                "phone": "100",
                "head_name": "Commissioner of Police",
                "head_email": "cp@mumbaipolice.gov.in",
                "head_phone": "+91-22-22621200",
                "keywords": "traffic,crime,safety,security,accident,parking,signal"
            },
            
            # Bangalore Departments
            {
                "name": "Bruhat Bengaluru Mahanagara Palike (BBMP)",
                "description": "Bangalore's civic body responsible for municipal services and urban development",
                "email": "complaints@bbmp.gov.in",
                "phone": "+91-80-22221100",
                "head_name": "BBMP Commissioner",
                "head_email": "commissioner@bbmp.gov.in",
                "head_phone": "+91-80-22221101",
                "keywords": "garbage collection,waste management,road maintenance,park,street light,drainage"
            },
            {
                "name": "Bangalore Traffic Police",
                "description": "Traffic management and road safety enforcement in Bangalore",
                "email": "traffic@bangalorepolice.gov.in",
                "phone": "103",
                "head_name": "Joint Commissioner Traffic",
                "head_email": "jcp.traffic@bangalorepolice.gov.in", 
                "head_phone": "+91-80-22294444",
                "keywords": "traffic jam,signal,road,accident,parking,vehicle"
            },
            
            # Chennai Departments
            {
                "name": "Greater Chennai Corporation",
                "description": "Chennai's municipal corporation managing civic services and urban infrastructure",
                "email": "complaints@chennaicorporation.gov.in",
                "phone": "+91-44-25619516",
                "head_name": "Corporation Commissioner",
                "head_email": "commissioner@chennaicorporation.gov.in",
                "head_phone": "+91-44-25619500",
                "keywords": "beach,coastal,power outage,water supply,road,waste"
            },
            {
                "name": "Tamil Nadu Electricity Board (TNEB)",
                "description": "Power supply and electrical infrastructure management in Tamil Nadu",
                "email": "complaints@tneb.gov.in",
                "phone": "+91-44-28412345",
                "head_name": "Chairman TNEB",
                "head_email": "chairman@tneb.gov.in",
                "head_phone": "+91-44-28412300",
                "keywords": "power outage,electricity,power cut,transformer,electrical"
            },
            
            # Kolkata Departments
            {
                "name": "Kolkata Municipal Corporation (KMC)",
                "description": "Kolkata's municipal body for civic services and urban management",
                "email": "complaints@kmcgov.in",
                "phone": "+91-33-22831100",
                "head_name": "Mayor of Kolkata",
                "head_email": "mayor@kmcgov.in",
                "head_phone": "+91-33-22831101",
                "keywords": "tram,pothole,park street,heritage,cultural,waste"
            },
            {
                "name": "West Bengal Transport Corporation",
                "description": "Public transportation services in West Bengal including buses and trams",
                "email": "complaints@wbtc.gov.in",
                "phone": "+91-33-22123456",
                "head_name": "Managing Director",
                "head_email": "md@wbtc.gov.in",
                "head_phone": "+91-33-22123400",
                "keywords": "bus,tram,public transport,route,service"
            },
            
            # Pune Departments
            {
                "name": "Pune Municipal Corporation (PMC)",
                "description": "Pune's civic body managing municipal services and infrastructure",
                "email": "complaints@pmc.gov.in",
                "phone": "+91-20-26123456",
                "head_name": "PMC Commissioner",
                "head_email": "commissioner@pmc.gov.in",
                "head_phone": "+91-20-26123400",
                "keywords": "auto rickshaw,water shortage,IT sector,traffic,waste,road"
            },
            
            # Hyderabad Departments
            {
                "name": "Greater Hyderabad Municipal Corporation (GHMC)",
                "description": "Hyderabad's municipal corporation for civic infrastructure and services",
                "email": "complaints@ghmc.gov.in",
                "phone": "+91-40-23456789",
                "head_name": "GHMC Commissioner",
                "head_email": "commissioner@ghmc.gov.in",
                "head_phone": "+91-40-23456700",
                "keywords": "metro construction,dust pollution,stray dog,IT corridor,gachibowli"
            },
            {
                "name": "Hyderabad Metro Rail Limited (HMR)",
                "description": "Metro rail construction and operations in Hyderabad",
                "email": "complaints@hmrl.co.in",
                "phone": "+91-40-23456800",
                "head_name": "Managing Director HMR",
                "head_email": "md@hmrl.co.in",
                "head_phone": "+91-40-23456801",
                "keywords": "metro,construction,dust,noise,transport"
            },
            
            # Ahmedabad Departments
            {
                "name": "Ahmedabad Municipal Corporation (AMC)",
                "description": "Ahmedabad's civic body for municipal services and urban development",
                "email": "complaints@amc.gov.in",
                "phone": "+91-79-25506400",
                "head_name": "Municipal Commissioner",
                "head_email": "commissioner@amc.gov.in",
                "head_phone": "+91-79-25506401",
                "keywords": "textile,industrial,sg highway,satellite,commercial"
            },
            {
                "name": "Ahmedabad BRTS Limited",
                "description": "Bus Rapid Transit System operations and maintenance in Ahmedabad",
                "email": "complaints@ahmedabadbrts.com",
                "phone": "+91-79-26302400",
                "head_name": "MD BRTS",
                "head_email": "md@ahmedabadbrts.com",
                "head_phone": "+91-79-26302401",
                "keywords": "brts,bus,public transport,route,schedule,delay"
            },
            
            # Jaipur Departments
            {
                "name": "Jaipur Municipal Corporation (JMC)",
                "description": "Jaipur's municipal corporation for heritage city management and civic services",
                "email": "complaints@jmc.rajasthan.gov.in",
                "phone": "+91-141-2651000",
                "head_name": "JMC Commissioner",
                "head_email": "commissioner@jmc.rajasthan.gov.in",
                "head_phone": "+91-141-2651001",
                "keywords": "heritage,tourism,pink city,malviya nagar,c scheme"
            },
            
            # Kochi Departments
            {
                "name": "Kochi Municipal Corporation",
                "description": "Kochi's municipal body for coastal city management and civic services",
                "email": "complaints@kochicorporation.gov.in",
                "phone": "+91-484-2352000",
                "head_name": "Mayor of Kochi",
                "head_email": "mayor@kochicorporation.gov.in",
                "head_phone": "+91-484-2352001",
                "keywords": "marine drive,coastal,backwater,port,fishing,tourism"
            },
            
            # State Level Departments
            {
                "name": "Road Transport Office (RTO)",
                "description": "Vehicle registration, licensing, and transport related services",
                "email": "complaints@rto.gov.in",
                "phone": "+91-11-23456789",
                "head_name": "Transport Commissioner",
                "head_email": "transport@rto.gov.in",
                "head_phone": "+91-11-23456700",
                "keywords": "vehicle,driving license,registration,transport,auto,taxi"
            },
            {
                "name": "Public Works Department (PWD)",
                "description": "Road construction, maintenance, and public infrastructure development",
                "email": "complaints@pwd.gov.in",
                "phone": "+91-11-23456800",
                "head_name": "Chief Engineer PWD",
                "head_email": "ce@pwd.gov.in",
                "head_phone": "+91-11-23456801",
                "keywords": "road construction,highway,bridge,infrastructure,pothole"
            },
            {
                "name": "Pollution Control Board",
                "description": "Environmental monitoring and pollution control across states",
                "email": "complaints@cpcb.nic.in",
                "phone": "+91-11-24305545",
                "head_name": "Chairman PCB",
                "head_email": "chairman@cpcb.nic.in",
                "head_phone": "+91-11-24305500",
                "keywords": "pollution,environment,air quality,noise,industrial,waste"
            }
        ]

        # Check if departments already exist
        existing_count = db.query(Department).count()
        if existing_count >= len(indian_departments):
            print(f"Indian departments already exist! Found {existing_count} departments in database.")
            return

        # Create Indian departments
        created_count = 0
        for dept_data in indian_departments:
            # Check if department already exists
            existing_dept = db.query(Department).filter(Department.name == dept_data["name"]).first()
            if existing_dept:
                continue

            department = Department(
                name=dept_data["name"],
                description=dept_data["description"],
                email=dept_data["email"],
                phone=dept_data["phone"],
                head_name=dept_data["head_name"],
                head_email=dept_data["head_email"],
                head_phone=dept_data["head_phone"],
                keywords=dept_data["keywords"],
                is_active=True
            )
            
            db.add(department)
            created_count += 1

        db.commit()
        
        if created_count > 0:
            print(f"✅ Created {created_count} Indian government departments!")
            print("🏛️  Added municipal corporations: MCD, BMC, BBMP, Chennai Corp, KMC, PMC, GHMC, AMC, JMC, Kochi Corp")
            print("🚨 Added specialized departments: Police, TNEB, WBTC, HMR, BRTS, RTO, PWD, PCB")
            print("📋 Each department has contact details, keywords for auto-assignment")
            print("🔗 Reports will be automatically assigned based on category keywords")
        else:
            print("ℹ️  All Indian departments already exist in the database")
        
    except Exception as e:
        print(f"❌ Error creating Indian departments: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_indian_departments()