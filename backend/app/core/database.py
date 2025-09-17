from sqlalchemy import create_engine, event, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.pool import StaticPool, QueuePool
from sqlalchemy.exc import OperationalError
from geoalchemy2 import Geography
import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
import logging
from .config import settings
from typing import Generator

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Database engine configuration
def create_database_engine():
    """Create database engine with proper configuration"""
    if "postgresql" in settings.database_url:
        # PostgreSQL with connection pooling
        engine = create_engine(
            settings.database_url,
            poolclass=QueuePool,
            pool_size=20,
            max_overflow=0,
            pool_recycle=3600,  # Recycle connections after 1 hour
            pool_pre_ping=True,  # Validate connections before use
            echo=settings.debug
        )
        
        # Enable PostGIS if configured
        if settings.enable_postgis:
            @event.listens_for(engine, "connect")
            def enable_postgis(dbapi_connection, connection_record):
                with dbapi_connection.cursor() as cursor:
                    # Enable PostGIS extension if not exists
                    cursor.execute("CREATE EXTENSION IF NOT EXISTS postgis")
                    cursor.execute("CREATE EXTENSION IF NOT EXISTS postgis_topology")
        
        return engine
    
    else:
        # SQLite fallback
        return create_engine(
            settings.database_url,
            poolclass=StaticPool,
            connect_args={"check_same_thread": False},
            echo=settings.debug
        )

# Create the engine
engine = create_database_engine()

# Create SessionLocal class
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create Base class for models
Base = declarative_base()

def get_db() -> Generator[Session, None, None]:
    """Dependency to get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_database_if_not_exists():
    """Create database if it doesn't exist (PostgreSQL only)"""
    if "postgresql" not in settings.database_url:
        return
    
    try:
        # Parse connection details
        db_url_parts = settings.database_url.replace('postgresql://', '').split('/')
        connection_part = db_url_parts[0]
        db_name = db_url_parts[1] if len(db_url_parts) > 1 else settings.database_name
        
        user_pass, host_port = connection_part.split('@')
        username, password = user_pass.split(':')
        host_port_parts = host_port.split(':')
        host = host_port_parts[0]
        port = int(host_port_parts[1]) if len(host_port_parts) > 1 else 5432
        
        # Connect to PostgreSQL server (not specific database)
        conn = psycopg2.connect(
            host=host,
            port=port,
            user=username,
            password=password,
            database='postgres'  # Connect to default postgres database
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        
        # Create database if it doesn't exist
        cursor = conn.cursor()
        cursor.execute(f"SELECT 1 FROM pg_database WHERE datname = '{db_name}'")
        exists = cursor.fetchone()
        
        if not exists:
            cursor.execute(f'CREATE DATABASE "{db_name}"')
            logger.info(f"Created database: {db_name}")
        else:
            logger.info(f"Database {db_name} already exists")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        logger.error(f"Error creating database: {e}")
        raise

def init_postgis():
    """Initialize PostGIS extensions"""
    if not settings.enable_postgis or "postgresql" not in settings.database_url:
        return
    
    try:
        with engine.connect() as connection:
            # Enable PostGIS extension
            connection.execute(text("CREATE EXTENSION IF NOT EXISTS postgis"))
            connection.execute(text("CREATE EXTENSION IF NOT EXISTS postgis_topology"))
            connection.execute(text("CREATE EXTENSION IF NOT EXISTS fuzzystrmatch"))
            connection.execute(text("CREATE EXTENSION IF NOT EXISTS postgis_tiger_geocoder"))
            connection.commit()
            logger.info("PostGIS extensions initialized successfully")
    except Exception as e:
        logger.error(f"Error initializing PostGIS: {e}")

def create_tables():
    """Create all tables with PostGIS support"""
    try:
        # Create database if needed
        create_database_if_not_exists()
        
        # Initialize PostGIS
        init_postgis()
        
        # Create all tables
        Base.metadata.create_all(bind=engine)
        logger.info("All tables created successfully")
        
    except Exception as e:
        logger.error(f"Error creating tables: {e}")
        raise

def check_database_connection() -> bool:
    """Check if database connection is working"""
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return True
    except Exception as e:
        logger.error(f"Database connection failed: {e}")
        return False

def get_postgis_version() -> str:
    """Get PostGIS version"""
    if "postgresql" not in settings.database_url:
        return "N/A (not using PostgreSQL)"
    
    try:
        with engine.connect() as connection:
            result = connection.execute(text("SELECT PostGIS_Version()"))
            version = result.fetchone()[0]
            return version
    except Exception as e:
        logger.error(f"Error getting PostGIS version: {e}")
        return "Unknown"
