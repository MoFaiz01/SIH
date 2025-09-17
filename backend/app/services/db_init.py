#!/usr/bin/env python3
"""
Database initialization and seeding script for Samadhan
"""
import sys
import os
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

# Add parent directory to path to import app modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.config import settings
from app.core.database import create_database_if_not_exists, init_postgis, Base, engine
from app.models import User, Department, Report
from app.models.report import ReportStatus, ReportPriority
from app.services.auth import get_password_hash


class DatabaseInitializer:
    """Database initialization and seeding service"""
    
    def __init__(self):
        self.engine = engine
        self.Session = sessionmaker(bind=engine)
    
    def check_postgresql_connection(self) -> bool:
        """Check if PostgreSQL server is running"""
        try:
            if "postgresql" not in settings.database_url:
                print("Using SQLite database")
                return True
                
            # Parse connection details
            db_url_parts = settings.database_url.replace('postgresql://', '').split('/')
            connection_part = db_url_parts[0]
            
            user_pass, host_port = connection_part.split('@')
            username, password = user_pass.split(':')
            host_port_parts = host_port.split(':')
            host = host_port_parts[0]
            port = int(host_port_parts[1]) if len(host_port_parts) > 1 else 5432
            
            # Try to connect to PostgreSQL
            conn = psycopg2.connect(
                host=host,
                port=port,
                user=username,
                password=password,
                database='postgres',
                connect_timeout=5
            )
            conn.close()
            print(f"✓ PostgreSQL server is running on {host}:{port}")
            return True
            
        except psycopg2.OperationalError as e:
            print(f"✗ PostgreSQL connection failed: {e}")
            print("Make sure PostgreSQL is running and credentials are correct")
            return False
        except Exception as e:
            print(f"✗ Unexpected error: {e}")
            return False
    
    def create_database(self):
        """Create database and enable PostGIS"""
        try:
            print("Creating database and enabling PostGIS...")
            create_database_if_not_exists()
            init_postgis()
            print("✓ Database and PostGIS setup completed")
        except Exception as e:
            print(f"✗ Database creation failed: {e}")
            raise
    
    def create_tables(self):
        """Create all database tables"""
        try:
            print("Creating database tables...")
            Base.metadata.create_all(bind=self.engine)
            print("✓ Tables created successfully")
        except Exception as e:
            print(f"✗ Table creation failed: {e}")
            raise
    
    def seed_departments(self):
        """Seed default departments"""
        session = self.Session()
        try:
            # Check if departments already exist
            if session.query(Department).count() > 0:
                print("Departments already exist, skipping seed")
                return
            
            departments_data = [
                {
                    'name': 'Public Works Department',
                    'description': 'Roads, bridges, and infrastructure maintenance',
                    'keywords': 'road,pothole,bridge,infrastructure,construction,maintenance',
                    'email': 'pwd@samadhan.gov.in',
                    'phone': '+91-11-23456789',
                    'is_active': True
                },
                {
                    'name': 'Municipal Corporation',
                    'description': 'Sanitation, waste management, and civic services',
                    'keywords': 'garbage,waste,sanitation,cleaning,drain,sewage',
                    'email': 'municipal@samadhan.gov.in',
                    'phone': '+91-11-23456790',
                    'is_active': True
                },
                {
                    'name': 'Electricity Board',
                    'description': 'Power supply and electrical infrastructure',
                    'keywords': 'electricity,power,streetlight,transformer,cable,outage',
                    'email': 'electricity@samadhan.gov.in',
                    'phone': '+91-11-23456791',
                    'is_active': True
                },
                {
                    'name': 'Water Supply Department',
                    'description': 'Water supply and pipeline maintenance',
                    'keywords': 'water,pipeline,leakage,supply,tap,shortage',
                    'email': 'water@samadhan.gov.in',
                    'phone': '+91-11-23456792',
                    'is_active': True
                },
                {
                    'name': 'Police Department',
                    'description': 'Public safety and law enforcement',
                    'keywords': 'safety,crime,police,security,traffic,accident',
                    'email': 'police@samadhan.gov.in',
                    'phone': '+91-11-100',
                    'is_active': True
                },
                {
                    'name': 'Parks and Recreation',
                    'description': 'Parks, gardens, and recreational facilities',
                    'keywords': 'park,garden,playground,recreation,trees,landscaping',
                    'email': 'parks@samadhan.gov.in',
                    'phone': '+91-11-23456793',
                    'is_active': True
                },
                {
                    'name': 'General Administration',
                    'description': 'General civic issues and administration',
                    'keywords': 'general,other,miscellaneous,admin,complaint',
                    'email': 'admin@samadhan.gov.in',
                    'phone': '+91-11-23456794',
                    'is_active': True
                }
            ]
            
            for dept_data in departments_data:
                department = Department(**dept_data)
                session.add(department)
            
            session.commit()
            print(f"✓ Seeded {len(departments_data)} departments")
            
        except Exception as e:
            session.rollback()
            print(f"✗ Department seeding failed: {e}")
            raise
        finally:
            session.close()
    
    def create_admin_user(self):
        """Create default admin user"""
        session = self.Session()
        try:
            # Check if admin user already exists
            admin_user = session.query(User).filter(User.email == settings.admin_email).first()
            if admin_user:
                print("Admin user already exists, skipping creation")
                return
            
            # Create admin user
            admin_user = User(
                email=settings.admin_email,
                full_name="System Administrator",
                phone_number="+91-11-23456789",
                hashed_password=get_password_hash(settings.admin_password),
                is_active=True,
                is_admin=True,
                is_verified=True,
                created_at=datetime.utcnow()
            )
            
            session.add(admin_user)
            session.commit()
            print(f"✓ Created admin user: {settings.admin_email}")
            
        except Exception as e:
            session.rollback()
            print(f"✗ Admin user creation failed: {e}")
            raise
        finally:
            session.close()
    
    def create_test_data(self):
        """Create some test data for development"""
        session = self.Session()
        try:
            # Skip if reports already exist
            if session.query(Report).count() > 0:
                print("Test data already exists, skipping creation")
                return
            
            # Get a department for test reports
            dept = session.query(Department).first()
            if not dept:
                print("No departments found, cannot create test data")
                return
            
            # Create test user
            test_user = User(
                email="citizen@test.com",
                full_name="Test Citizen",
                phone_number="+91-98765-43210",
                hashed_password=get_password_hash("testpassword"),
                is_active=True,
                is_verified=True
            )
            session.add(test_user)
            session.commit()
            
            # Create test reports
            test_reports = [
                {
                    'title': 'Pothole on Main Street',
                    'description': 'Large pothole causing traffic issues on Main Street near City Mall',
                    'category': 'roads',
                    'latitude': 28.6139,
                    'longitude': 77.2090,
                    'address': 'Main Street, Central Delhi',
                    'city': 'Delhi',
                    'status': ReportStatus.SUBMITTED,
                    'priority': ReportPriority.HIGH
                },
                {
                    'title': 'Streetlight not working',
                    'description': 'Streetlight has been non-functional for past week, creating safety concerns',
                    'category': 'electricity',
                    'latitude': 28.6129,
                    'longitude': 77.2295,
                    'address': 'Park Avenue, Connaught Place',
                    'city': 'Delhi',
                    'status': ReportStatus.ACKNOWLEDGED,
                    'priority': ReportPriority.MEDIUM
                },
                {
                    'title': 'Garbage not collected',
                    'description': 'Garbage has not been collected for 3 days, causing hygiene issues',
                    'category': 'sanitation',
                    'latitude': 28.5355,
                    'longitude': 77.3910,
                    'address': 'Sector 62, Noida',
                    'city': 'Noida',
                    'status': ReportStatus.IN_PROGRESS,
                    'priority': ReportPriority.HIGH
                },
                {
                    'title': 'Water leakage from pipe',
                    'description': 'Major water leakage from main pipeline causing water wastage',
                    'category': 'water',
                    'latitude': 28.4595,
                    'longitude': 77.0266,
                    'address': 'MG Road, Gurgaon',
                    'city': 'Gurgaon',
                    'status': ReportStatus.RESOLVED,
                    'priority': ReportPriority.CRITICAL
                }
            ]
            
            for report_data in test_reports:
                report = Report(
                    user_id=test_user.id,
                    department_id=dept.id,
                    **report_data
                )
                session.add(report)
            
            session.commit()
            print(f"✓ Created test user and {len(test_reports)} test reports")
            
        except Exception as e:
            session.rollback()
            print(f"✗ Test data creation failed: {e}")
            raise
        finally:
            session.close()
    
    def verify_postgis_installation(self):
        """Verify PostGIS installation"""
        if "postgresql" not in settings.database_url:
            print("Skipping PostGIS verification (using SQLite)")
            return True
            
        try:
            with self.engine.connect() as connection:
                # Check PostGIS version
                result = connection.execute(text("SELECT PostGIS_Version()"))
                version = result.fetchone()[0]
                print(f"✓ PostGIS Version: {version}")
                
                # Test spatial functionality
                result = connection.execute(text("""
                    SELECT ST_AsText(ST_Point(-77.036, 38.895))
                """))
                point = result.fetchone()[0]
                print(f"✓ PostGIS spatial test: {point}")
                
                return True
        except Exception as e:
            print(f"✗ PostGIS verification failed: {e}")
            return False
    
    def initialize_all(self, include_test_data=False):
        """Initialize complete database setup"""
        print("=" * 60)
        print("SAMADHAN DATABASE INITIALIZATION")
        print("=" * 60)
        
        try:
            # Step 1: Check PostgreSQL connection
            if not self.check_postgresql_connection():
                return False
            
            # Step 2: Create database and enable PostGIS
            self.create_database()
            
            # Step 3: Create tables
            self.create_tables()
            
            # Step 4: Verify PostGIS
            self.verify_postgis_installation()
            
            # Step 5: Seed departments
            self.seed_departments()
            
            # Step 6: Create admin user
            self.create_admin_user()
            
            # Step 7: Create test data (optional)
            if include_test_data:
                self.create_test_data()
            
            print("=" * 60)
            print("✓ DATABASE INITIALIZATION COMPLETED SUCCESSFULLY!")
            print("=" * 60)
            print(f"Database URL: {settings.database_url}")
            print(f"Admin Email: {settings.admin_email}")
            print(f"Admin Password: {settings.admin_password}")
            if include_test_data:
                print("Test User: citizen@test.com / testpassword")
            print("=" * 60)
            
            return True
            
        except Exception as e:
            print("=" * 60)
            print(f"✗ DATABASE INITIALIZATION FAILED: {e}")
            print("=" * 60)
            return False


if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description='Initialize Samadhan database')
    parser.add_argument('--with-test-data', action='store_true', help='Include test data')
    parser.add_argument('--check-only', action='store_true', help='Only check connection')
    
    args = parser.parse_args()
    
    initializer = DatabaseInitializer()
    
    if args.check_only:
        if initializer.check_postgresql_connection():
            print("✓ Database connection successful")
            sys.exit(0)
        else:
            print("✗ Database connection failed")
            sys.exit(1)
    else:
        success = initializer.initialize_all(include_test_data=args.with_test_data)
        sys.exit(0 if success else 1)