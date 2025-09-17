from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import uuid
import io
from PIL import Image

from ..core.database import get_db
from ..core.config import settings
from ..schemas import ReportCreate, ReportResponse, ReportUpdate
from ..models import Report, User, Department
from ..models.report import ReportStatus
from ..services.auth import get_current_user, get_current_admin_user
from ..services.email import send_status_update_email

router = APIRouter()

def assign_department(db: Session, category: str, description: str) -> Optional[int]:
    """Simple routing engine to assign report to department based on category"""
    # Get all departments with keywords
    departments = db.query(Department).filter(Department.is_active == True).all()
    
    category_lower = category.lower()
    description_lower = description.lower()
    
    # Simple keyword matching
    for dept in departments:
        if dept.keywords:
            keywords = [kw.strip().lower() for kw in dept.keywords.split(',')]
            for keyword in keywords:
                if keyword in category_lower or keyword in description_lower:
                    return dept.id
    
    # Default assignment - find a "General" department or first active department
    general_dept = db.query(Department).filter(
        Department.name.ilike('%general%'),
        Department.is_active == True
    ).first()
    
    if general_dept:
        return general_dept.id
    
    # Return first active department as fallback
    first_dept = db.query(Department).filter(Department.is_active == True).first()
    return first_dept.id if first_dept else None

@router.post("/", response_model=ReportResponse)
async def create_report(
    title: str = Form(...),
    description: str = Form(...),
    category: str = Form(...),
    latitude: float = Form(...),
    longitude: float = Form(...),
    address: Optional[str] = Form(None),
    landmark: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new report with optional image upload"""
    
    # Validate image if provided
    image_path = None
    if image:
        # Validate file type
        if not image.content_type.startswith('image/'):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File must be an image"
            )
        
        # Validate file size
        content = await image.read()
        if len(content) > settings.max_file_size:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="File size too large"
            )
        
        # Save image
        file_extension = os.path.splitext(image.filename)[1]
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        image_path = os.path.join(settings.upload_dir, unique_filename)
        
        # Create upload directory if it doesn't exist
        os.makedirs(settings.upload_dir, exist_ok=True)
        
        # Save and optimize image
        try:
            with Image.open(io.BytesIO(content)) as img:
                # Convert to RGB if necessary
                if img.mode in ('RGBA', 'P'):
                    img = img.convert('RGB')
                
                # Resize if too large
                max_size = (1920, 1080)
                img.thumbnail(max_size, Image.Resampling.LANCZOS)
                
                # Save optimized image
                img.save(image_path, 'JPEG', quality=85, optimize=True)
                
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid image file"
            )
    
    # Assign department
    department_id = assign_department(db, category, description)
    
    # Create report
    report = Report(
        user_id=current_user.id,
        department_id=department_id,
        title=title,
        description=description,
        category=category,
        latitude=latitude,
        longitude=longitude,
        address=address,
        landmark=landmark,
        image_path=unique_filename if image_path else None
    )
    
    db.add(report)
    db.commit()
    db.refresh(report)
    
    return report

@router.get("/", response_model=List[ReportResponse])
def get_reports(
    skip: int = 0,
    limit: int = 100,
    status_filter: Optional[ReportStatus] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get reports for current user"""
    query = db.query(Report).filter(Report.user_id == current_user.id)
    
    if status_filter:
        query = query.filter(Report.status == status_filter)
    
    if category:
        query = query.filter(Report.category.ilike(f"%{category}%"))
    
    reports = query.offset(skip).limit(limit).all()
    return reports

@router.get("/all", response_model=List[ReportResponse])
def get_all_reports(
    skip: int = 0,
    limit: int = 100,
    status_filter: Optional[ReportStatus] = None,
    category: Optional[str] = None,
    department_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Get all reports (admin only)"""
    query = db.query(Report)
    
    if status_filter:
        query = query.filter(Report.status == status_filter)
    
    if category:
        query = query.filter(Report.category.ilike(f"%{category}%"))
    
    if department_id:
        query = query.filter(Report.department_id == department_id)
    
    reports = query.offset(skip).limit(limit).all()
    return reports

@router.get("/{report_id}", response_model=ReportResponse)
def get_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific report"""
    report = db.query(Report).filter(Report.id == report_id).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found"
        )
    
    # Check if user owns the report or is admin
    if report.user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    return report

@router.patch("/{report_id}", response_model=ReportResponse)
async def update_report(
    report_id: int,
    report_update: ReportUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Update report (admin only)"""
    report = db.query(Report).filter(Report.id == report_id).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found"
        )
    
    # Store old status for notification
    old_status = report.status.value
    
    # Update fields
    update_data = report_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if hasattr(report, field):
            setattr(report, field, value)
    
    # Update timestamps based on status
    if report_update.status:
        if report_update.status == ReportStatus.ACKNOWLEDGED and not report.acknowledged_at:
            from datetime import datetime
            report.acknowledged_at = datetime.utcnow()
        elif report_update.status == ReportStatus.RESOLVED and not report.resolved_at:
            from datetime import datetime
            report.resolved_at = datetime.utcnow()
    
    db.commit()
    db.refresh(report)
    
    # Send email notification if status changed
    if report_update.status and old_status != report.status.value:
        user = db.query(User).filter(User.id == report.user_id).first()
        if user:
            await send_status_update_email(
                user.email,
                report.title,
                old_status,
                report.status.value,
                report_update.admin_notes
            )
    
    return report

@router.delete("/{report_id}")
def delete_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete report"""
    report = db.query(Report).filter(Report.id == report_id).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found"
        )
    
    # Check if user owns the report or is admin
    if report.user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    # Delete image file if exists
    if report.image_path:
        image_path = os.path.join(settings.upload_dir, report.image_path)
        if os.path.exists(image_path):
            os.remove(image_path)
    
    db.delete(report)
    db.commit()
    
    return {"message": "Report deleted successfully"}

