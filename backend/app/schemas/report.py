from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from ..models.report import ReportStatus, ReportPriority

class ReportBase(BaseModel):
    title: str
    description: str
    category: str
    latitude: float
    longitude: float
    address: Optional[str] = None
    landmark: Optional[str] = None

class ReportCreate(ReportBase):
    pass

class ReportUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    status: Optional[ReportStatus] = None
    priority: Optional[ReportPriority] = None
    admin_notes: Optional[str] = None
    resolution_notes: Optional[str] = None
    estimated_completion: Optional[datetime] = None
    department_id: Optional[int] = None

class ReportResponse(ReportBase):
    id: int
    user_id: int
    department_id: Optional[int] = None
    image_path: Optional[str] = None
    status: ReportStatus
    priority: ReportPriority
    admin_notes: Optional[str] = None
    resolution_notes: Optional[str] = None
    estimated_completion: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    acknowledged_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True
