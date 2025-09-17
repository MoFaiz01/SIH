from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, and_, or_
from typing import Optional, List
from datetime import datetime, timedelta
from pydantic import BaseModel

from ..core.database import get_db
from ..models import User, Report, Department
from ..models.report import ReportStatus, ReportPriority
from ..services.auth import get_current_admin_user, authenticate_user, create_user
from ..services.media_storage import get_media_storage
from ..services.email import send_email, send_status_update_email
from ..core.security import create_access_token, get_password_hash
from ..schemas import DepartmentCreate, DepartmentResponse

router = APIRouter()

# Pydantic models for API requests/responses
class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: dict

class DashboardStats(BaseModel):
    total_reports: int
    pending_reports: int
    in_progress_reports: int
    resolved_reports: int
    total_users: int
    active_users: int
    admin_users: int

class ReportUpdateRequest(BaseModel):
    status: ReportStatus
    admin_notes: Optional[str] = None
    department_id: Optional[int] = None

class UserCreateRequest(BaseModel):
    full_name: str
    email: str
    phone: Optional[str] = None
    password: str
    role: str  # "admin", "staff", or "user"
    is_verified: bool = False

class UserUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    role: Optional[str] = None
    is_verified: Optional[bool] = None
    is_active: Optional[bool] = None
    password: Optional[str] = None

class NotificationRequest(BaseModel):
    notification_type: str
    recipients: str
    subject: str
    message: str

# Helper functions
def serialize_user(user: User) -> dict:
    """Serialize user object to dictionary"""
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "phone": user.phone,
        "is_active": user.is_active,
        "is_admin": user.is_admin,
        "is_staff": user.is_staff,
        "is_verified": user.is_verified,
        "address": user.address,
        "city": user.city,
        "state": user.state,
        "pincode": user.pincode,
        "created_at": user.created_at.isoformat() if user.created_at else None,
        "updated_at": user.updated_at.isoformat() if user.updated_at else None,
        "last_login": user.last_login.isoformat() if user.last_login else None,
    }

def serialize_report(report: Report) -> dict:
    """Serialize report object to dictionary"""
    return {
        "id": report.id,
        "user_id": report.user_id,
        "department_id": report.department_id,
        "title": report.title,
        "description": report.description,
        "category": report.category,
        "latitude": report.latitude,
        "longitude": report.longitude,
        "address": report.address,
        "landmark": report.landmark,
        "city": report.city,
        "district": report.district,
        "pincode": report.pincode,
        "images": report.images,
        "status": report.status.value,
        "priority": report.priority.value if report.priority else "medium",
        "admin_notes": report.admin_notes,
        "resolution_notes": report.resolution_notes,
        "estimated_completion": report.estimated_completion.isoformat() if report.estimated_completion else None,
        "assigned_to": report.assigned_to,
        "view_count": report.view_count,
        "upvotes": report.upvotes,
        "downvotes": report.downvotes,
        "is_verified": report.is_verified,
        "is_spam": report.is_spam,
        "created_at": report.created_at.isoformat() if report.created_at else None,
        "updated_at": report.updated_at.isoformat() if report.updated_at else None,
        "acknowledged_at": report.acknowledged_at.isoformat() if report.acknowledged_at else None,
        "resolved_at": report.resolved_at.isoformat() if report.resolved_at else None,
        "user": serialize_user(report.user) if hasattr(report, 'user') and report.user else None,
        "department": {
            "id": report.department.id,
            "name": report.department.name,
            "description": report.department.description,
            "email": report.department.email,
            "phone": report.department.phone
        } if hasattr(report, 'department') and report.department else None
    }

# Authentication endpoints
@router.post("/api/auth/login", response_model=LoginResponse)
async def admin_login(
    login_data: LoginRequest,
    db: Session = Depends(get_db)
):
    """Admin login endpoint"""
    user = authenticate_user(db, login_data.email, login_data.password)
    
    if not user or not user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials or insufficient permissions"
        )
    
    # Update last login
    user.last_login = datetime.utcnow()
    db.commit()
    
    # Create token
    access_token = create_access_token(subject=user.id)
    
    return LoginResponse(
        access_token=access_token,
        token_type="bearer",
        user=serialize_user(user)
    )

@router.get("/api/auth/me")
async def get_current_admin(
    current_user: User = Depends(get_current_admin_user)
):
    """Get current admin user info"""
    return serialize_user(current_user)

# Dashboard endpoints
@router.get("/api/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Get dashboard statistics"""
    total_reports = db.query(Report).count()
    pending_reports = db.query(Report).filter(Report.status == ReportStatus.SUBMITTED).count()
    in_progress_reports = db.query(Report).filter(Report.status == ReportStatus.IN_PROGRESS).count()
    resolved_reports = db.query(Report).filter(Report.status == ReportStatus.RESOLVED).count()
    
    total_users = db.query(User).count()
    active_users = db.query(User).filter(User.is_active == True).count()
    admin_users = db.query(User).filter(User.is_admin == True).count()
    
    return DashboardStats(
        total_reports=total_reports,
        pending_reports=pending_reports,
        in_progress_reports=in_progress_reports,
        resolved_reports=resolved_reports,
        total_users=total_users,
        active_users=active_users,
        admin_users=admin_users
    )

# Reports endpoints
@router.get("/api/reports")
async def get_reports(
    page: int = 1,
    per_page: int = 20,
    status_filter: Optional[str] = None,
    category_filter: Optional[str] = None,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Get paginated reports with filters"""
    offset = (page - 1) * per_page
    
    # Build query
    query = db.query(Report).join(User)
    
    if status_filter and status_filter != "all":
        query = query.filter(Report.status == status_filter)
    
    if category_filter and category_filter != "all":
        query = query.filter(Report.category == category_filter)
    
    if search:
        query = query.filter(
            or_(
                Report.title.contains(search),
                Report.description.contains(search),
                User.full_name.contains(search)
            )
        )
    
    # Get total count
    total = query.count()
    
    # Get paginated results
    reports = query.order_by(desc(Report.created_at)).offset(offset).limit(per_page).all()
    
    return {
        "items": [serialize_report(report) for report in reports],
        "total": total,
        "page": page,
        "per_page": per_page,
        "pages": (total + per_page - 1) // per_page
    }

@router.get("/api/reports/{report_id}")
async def get_report(
    report_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Get single report by ID"""
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    return serialize_report(report)

@router.patch("/api/reports/{report_id}")
async def update_report(
    report_id: int,
    update_data: ReportUpdateRequest,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Update report status and notes"""
    report = db.query(Report).filter(Report.id == report_id).first()
    
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    # Update report
    old_status = report.status.value
    report.status = update_data.status
    
    if update_data.admin_notes:
        report.admin_notes = update_data.admin_notes
    
    if update_data.department_id:
        report.department_id = update_data.department_id
    
    # Update timestamps
    if update_data.status.value == "acknowledged" and not report.acknowledged_at:
        report.acknowledged_at = datetime.utcnow()
    elif update_data.status.value == "resolved" and not report.resolved_at:
        report.resolved_at = datetime.utcnow()
    
    db.commit()
    
    # Send email notification
    user = db.query(User).filter(User.id == report.user_id).first()
    if user and old_status != update_data.status.value:
        await send_status_update_email(
            user.email,
            report.title,
            old_status,
            update_data.status.value,
            update_data.admin_notes
        )
    
    return serialize_report(report)

# Users endpoints
@router.get("/api/users")
async def get_users(
    page: int = 1,
    per_page: int = 20,
    search: Optional[str] = None,
    role_filter: Optional[str] = None,
    status_filter: Optional[str] = None,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Get paginated users with filters"""
    offset = (page - 1) * per_page
    
    # Build query
    query = db.query(User)
    
    if search:
        query = query.filter(
            or_(
                User.full_name.contains(search),
                User.email.contains(search)
            )
        )
    
    if role_filter:
        if role_filter == "admin":
            query = query.filter(User.is_admin == True)
        elif role_filter == "staff":
            query = query.filter(User.is_staff == True, User.is_admin == False)
        elif role_filter == "user":
            query = query.filter(User.is_admin == False, User.is_staff == False)
    
    if status_filter:
        if status_filter == "active":
            query = query.filter(User.is_active == True)
        elif status_filter == "inactive":
            query = query.filter(User.is_active == False)
        elif status_filter == "verified":
            query = query.filter(User.is_verified == True)
        elif status_filter == "unverified":
            query = query.filter(User.is_verified == False)
    
    # Get total count
    total = query.count()
    
    # Get paginated results
    users = query.order_by(desc(User.created_at)).offset(offset).limit(per_page).all()
    
    # Add reports count for each user
    users_with_counts = []
    for user in users:
        user_dict = serialize_user(user)
        user_dict["reports_count"] = db.query(Report).filter(Report.user_id == user.id).count()
        users_with_counts.append(user_dict)
    
    return {
        "items": users_with_counts,
        "total": total,
        "page": page,
        "per_page": per_page,
        "pages": (total + per_page - 1) // per_page
    }

@router.post("/api/users")
async def create_user_endpoint(
    user_data: UserCreateRequest,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Create new user"""
    try:
        # Check if user already exists
        existing_user = db.query(User).filter(User.email == user_data.email).first()
        if existing_user:
            raise HTTPException(status_code=400, detail="User with this email already exists")
        
        # Create user
        new_user = create_user(db, user_data.email, user_data.full_name, user_data.password)
        
        # Set additional properties
        if user_data.phone:
            new_user.phone = user_data.phone
        
        if user_data.role == "admin":
            new_user.is_admin = True
            new_user.is_staff = True
        elif user_data.role == "staff":
            new_user.is_staff = True
        
        new_user.is_verified = user_data.is_verified
        
        db.commit()
        
        return serialize_user(new_user)
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.patch("/api/users/{user_id}")
async def update_user(
    user_id: int,
    user_data: UserUpdateRequest,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Update user"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    try:
        # Update user properties
        if user_data.full_name is not None:
            user.full_name = user_data.full_name
        if user_data.email is not None:
            user.email = user_data.email
        if user_data.phone is not None:
            user.phone = user_data.phone
        if user_data.is_verified is not None:
            user.is_verified = user_data.is_verified
        if user_data.is_active is not None:
            user.is_active = user_data.is_active
        
        # Update role
        if user_data.role is not None:
            if user_data.role == "admin":
                user.is_admin = True
                user.is_staff = True
            elif user_data.role == "staff":
                user.is_admin = False
                user.is_staff = True
            else:
                user.is_admin = False
                user.is_staff = False
        
        # Update password if provided
        if user_data.password is not None:
            user.hashed_password = get_password_hash(user_data.password)
        
        db.commit()
        
        return serialize_user(user)
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/api/users/{user_id}/toggle-status")
async def toggle_user_status(
    user_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Toggle user active status"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Don't allow deactivating self
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot deactivate yourself")
    
    user.is_active = not user.is_active
    db.commit()
    
    return {"success": True, "is_active": user.is_active}

# Departments endpoints
@router.get("/api/departments", response_model=List[DepartmentResponse])
async def get_departments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Get all departments"""
    departments = db.query(Department).all()
    return departments

@router.post("/api/departments", response_model=DepartmentResponse)
async def create_department(
    department: DepartmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Create new department"""
    db_department = Department(**department.model_dump())
    db.add(db_department)
    db.commit()
    db.refresh(db_department)
    return db_department

# Analytics endpoints
@router.get("/api/analytics")
async def get_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Get analytics data"""
    
    # Status distribution
    status_stats = db.query(
        Report.status,
        func.count(Report.id).label('count')
    ).group_by(Report.status).all()
    
    # Category distribution
    category_stats = db.query(
        Report.category,
        func.count(Report.id).label('count')
    ).group_by(Report.category).all()
    
    # Department distribution
    dept_stats = db.query(
        Department.name,
        func.count(Report.id).label('count')
    ).outerjoin(Report).group_by(Department.id, Department.name).all()
    
    # Monthly trends (last 12 months)
    monthly_stats = db.query(
        func.date_trunc('month', Report.created_at).label('month'),
        func.count(Report.id).label('count')
    ).group_by(func.date_trunc('month', Report.created_at)).order_by('month').all()
    
    return {
        "status_distribution": [{"status": stat[0].value, "count": stat[1]} for stat in status_stats],
        "category_distribution": [{"category": stat[0], "count": stat[1]} for stat in category_stats],
        "department_distribution": [{"department": stat[0], "count": stat[1]} for stat in dept_stats],
        "monthly_trends": [{"month": stat[0].isoformat(), "count": stat[1]} for stat in monthly_stats]
    }

# Media endpoints
@router.get("/api/media")
async def get_media_files(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Get media files from reports"""
    reports_with_media = db.query(Report).filter(
        Report.images.isnot(None)
    ).all()
    
    media_files = []
    media_storage = get_media_storage()
    
    for report in reports_with_media:
        if report.images:
            for image in report.images:
                file_info = media_storage.get_file_info(image)
                if file_info:
                    media_files.append({
                        'filename': image,
                        'url': media_storage.get_file_url(image),
                        'report_id': report.id,
                        'report_title': report.title,
                        'type': 'image',
                        'size': file_info.get('size', 0),
                        'uploaded': report.created_at.isoformat()
                    })
    
    return {
        "media_files": media_files,
        "total_files": len(media_files),
        "total_size": sum(f['size'] for f in media_files)
    }

@router.delete("/api/media/{filename}")
async def delete_media_file(
    filename: str,
    current_user: User = Depends(get_current_admin_user)
):
    """Delete media file"""
    media_storage = get_media_storage()
    success = media_storage.delete_file(filename)
    
    return {"success": success}

# Notifications endpoints
@router.post("/api/notifications/send")
async def send_notification(
    notification_data: NotificationRequest,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Send notification to users"""
    success_count = 0
    error_count = 0
    
    # Get recipient users
    if notification_data.recipients == "all":
        users = db.query(User).filter(User.is_verified == True).all()
    elif notification_data.recipients == "admins":
        users = db.query(User).filter(User.is_admin == True).all()
    elif notification_data.recipients == "citizens":
        users = db.query(User).filter(User.is_admin == False).all()
    else:
        # Specific email addresses
        email_list = [email.strip() for email in notification_data.recipients.split(',')]
        users = db.query(User).filter(User.email.in_(email_list)).all()
    
    # Send notifications
    for user in users:
        try:
            if notification_data.notification_type == "email":
                success = await send_email(
                    user.email,
                    f"[Lok Drishti] {notification_data.subject}",
                    notification_data.message,
                    is_html=True
                )
                if success:
                    success_count += 1
                else:
                    error_count += 1
            
        except Exception as e:
            print(f"Failed to send notification to {user.email}: {e}")
            error_count += 1
    
    return {
        "success": error_count == 0,
        "message": f"Sent {success_count} notifications successfully" + (f", {error_count} failed" if error_count > 0 else ""),
        "success_count": success_count,
        "error_count": error_count
    }