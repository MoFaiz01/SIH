from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class DepartmentBase(BaseModel):
    name: str
    description: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None

class DepartmentCreate(DepartmentBase):
    head_name: Optional[str] = None
    head_email: Optional[str] = None
    head_phone: Optional[str] = None
    keywords: Optional[str] = None

class DepartmentResponse(DepartmentBase):
    id: int
    is_active: bool
    head_name: Optional[str] = None
    head_email: Optional[str] = None
    head_phone: Optional[str] = None
    keywords: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
