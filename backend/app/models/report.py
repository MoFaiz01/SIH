from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey, Enum, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from geoalchemy2 import Geography
from ..core.database import Base
import enum

class ReportStatus(enum.Enum):
    SUBMITTED = "submitted"
    ACKNOWLEDGED = "acknowledged"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"
    REJECTED = "rejected"

class ReportPriority(enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class Report(Base):
    __tablename__ = "reports"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    
    # Report content
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String, nullable=False)  # road, water, electricity, waste, etc.
    
    # Location data
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    address = Column(Text, nullable=True)
    landmark = Column(String, nullable=True)
    city = Column(String, nullable=True)
    district = Column(String, nullable=True)
    pincode = Column(String, nullable=True)
    
    # Media
    image_path = Column(String, nullable=True)
    
    # Status and priority
    status = Column(Enum(ReportStatus), default=ReportStatus.SUBMITTED, nullable=False)
    priority = Column(Enum(ReportPriority), default=ReportPriority.MEDIUM, nullable=False)
    
    # Admin fields
    admin_notes = Column(Text, nullable=True)
    resolution_notes = Column(Text, nullable=True)
    estimated_completion = Column(DateTime(timezone=True), nullable=True)
    assigned_to = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # Analytics and spam detection
    view_count = Column(Integer, default=0)
    upvotes = Column(Integer, default=0)
    downvotes = Column(Integer, default=0)
    is_verified = Column(Boolean, default=False)
    is_spam = Column(Boolean, default=False)
    spam_score = Column(Float, default=0.0)
    duplicate_of = Column(Integer, ForeignKey("reports.id"), nullable=True)
    
    # Media additional fields
    voice_note_path = Column(String, nullable=True)
    additional_images = Column(Text, nullable=True)  # JSON array of image paths
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    acknowledged_at = Column(DateTime(timezone=True), nullable=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="reports", foreign_keys=[user_id])
    department = relationship("Department", back_populates="reports")
    assigned_user = relationship("User", foreign_keys=[assigned_to], overlaps="assigned_reports")
    duplicate_report = relationship("Report", remote_side=[id], foreign_keys=[duplicate_of])
    
    @property
    def images(self):
        """Return list of image paths"""
        images_list = []
        if self.image_path:
            images_list.append(self.image_path)
        if self.additional_images:
            import json
            try:
                additional = json.loads(self.additional_images)
                images_list.extend(additional)
            except (json.JSONDecodeError, TypeError):
                pass
        return images_list if images_list else None
    
    def __repr__(self):
        return f"<Report(id={self.id}, title={self.title}, status={self.status})>"
