from sqlalchemy.orm import Session
from ..core.database import SessionLocal
from ..core.security import get_password_hash
from ..core.config import settings
from ..models import User, Department

def create_default_admin(db: Session):
    """Create default admin user"""
    admin = db.query(User).filter(User.email == settings.admin_email).first()
    if not admin:
        admin = User(
            email=settings.admin_email,
            full_name="System Administrator",
            hashed_password=get_password_hash(settings.admin_password),
            is_admin=True,
            is_verified=True,
            is_active=True
        )
        db.add(admin)
        db.commit()
        print(f"✅ Created admin user: {settings.admin_email}")
    else:
        print(f"ℹ️  Admin user already exists: {settings.admin_email}")

def create_default_departments(db: Session):
    """Create default government departments"""
    departments_data = [
        {
            "name": "Public Works Department",
            "description": "Responsible for roads, infrastructure maintenance, and public facilities",
            "keywords": "road,pothole,street,infrastructure,construction,sidewalk,traffic"
        },
        {
            "name": "Water Supply Department", 
            "description": "Manages water supply, sewage, and drainage systems",
            "keywords": "water,pipe,leak,sewage,drain,flooding,blockage,tap"
        },
        {
            "name": "Electricity Department",
            "description": "Handles electrical infrastructure and power supply issues",
            "keywords": "electricity,power,outage,transformer,wire,pole,streetlight"
        },
        {
            "name": "Waste Management Department",
            "description": "Oversees garbage collection and waste disposal",
            "keywords": "garbage,waste,trash,dump,collection,cleaning,sanitation"
        },
        {
            "name": "Parks and Recreation",
            "description": "Maintains parks, gardens, and recreational facilities",
            "keywords": "park,garden,playground,trees,maintenance,recreation"
        },
        {
            "name": "General Administration",
            "description": "Handles general civic issues and coordination between departments",
            "keywords": "general,admin,coordination,complaint,other"
        }
    ]
    
    for dept_data in departments_data:
        dept = db.query(Department).filter(Department.name == dept_data["name"]).first()
        if not dept:
            dept = Department(**dept_data)
            db.add(dept)
            print(f"✅ Created department: {dept_data['name']}")
        else:
            print(f"ℹ️  Department already exists: {dept_data['name']}")
    
    db.commit()

def init_database():
    """Initialize database with default data"""
    print("🔄 Initializing database...")
    
    db = SessionLocal()
    try:
        create_default_admin(db)
        create_default_departments(db)
        print("✅ Database initialization completed!")
    except Exception as e:
        print(f"❌ Database initialization failed: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_database()
