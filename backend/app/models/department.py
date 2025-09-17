from sqlalchemy import Column, Integer, String, Boolean, Text, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..core.database import Base

class Department(Base):
    __tablename__ = "departments"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    description = Column(Text, nullable=True)
    email = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    
    # Department head information
    head_name = Column(String, nullable=True)
    head_email = Column(String, nullable=True)
    head_phone = Column(String, nullable=True)
    
    # Keywords for automatic assignment
    keywords = Column(Text, nullable=True)  # Comma-separated keywords
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    reports = relationship("Report", back_populates="department")
    
    def __repr__(self):
        return f"<Department(id={self.id}, name={self.name})>"
