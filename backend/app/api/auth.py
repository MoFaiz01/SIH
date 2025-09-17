from fastapi import APIRouter, Depends, HTTPException, status, Form
from sqlalchemy.orm import Session
from datetime import timedelta

from ..core.database import get_db
from ..core.config import settings
from ..core.security import create_access_token
from ..schemas import UserCreate, UserResponse, Token, OTPRequest, OTPVerify
from ..services.auth import (
    authenticate_user, 
    create_user, 
    create_user_otp, 
    verify_otp,
    get_current_user
)
from ..services.email import send_otp_email
from ..models import User

router = APIRouter()

@router.post("/register", response_model=dict)
async def register(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):
    """Register new user and send OTP for verification"""
    try:
        # Create user
        user = create_user(db, user_data.email, user_data.full_name, user_data.password)
        
        # Generate OTP
        otp_code = create_user_otp(db, user, "registration")
        
        # Send OTP email
        await send_otp_email(user.email, otp_code, "registration")
        
        return {
            "message": "User registered successfully. Please verify your email with the OTP sent.",
            "user_id": user.id
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Registration failed"
        )

@router.post("/send-otp")
async def send_otp(
    otp_request: OTPRequest,
    db: Session = Depends(get_db)
):
    """Send OTP to user email"""
    # Get user
    user = db.query(User).filter(User.email == otp_request.email).first()
    if not user:
        # For security, don't reveal if email exists
        return {"message": "If the email exists, an OTP has been sent."}
    
    # Generate OTP
    otp_code = create_user_otp(db, user, otp_request.purpose)
    
    # Send OTP email
    await send_otp_email(user.email, otp_code, otp_request.purpose)
    
    return {"message": "OTP sent to your email"}

@router.post("/verify-otp", response_model=Token)
async def verify_otp_endpoint(
    otp_verify: OTPVerify,
    db: Session = Depends(get_db)
):
    """Verify OTP and return access token"""
    user = verify_otp(db, otp_verify.email, otp_verify.otp_code, otp_verify.purpose)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired OTP"
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
    access_token = create_access_token(
        subject=user.id, expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }

@router.post("/login", response_model=Token)
async def login(
    email: str,
    password: str = None,
    db: Session = Depends(get_db)
):
    """Login with email/password or initiate OTP login"""
    if password:
        # Password login
        user = authenticate_user(db, email, password)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password"
            )
        
        # Create access token
        access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
        access_token = create_access_token(
            subject=user.id, expires_delta=access_token_expires
        )
        
        return {
            "access_token": access_token,
            "token_type": "bearer"
        }
    else:
        # OTP login - send OTP
        user = db.query(User).filter(User.email == email).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Generate OTP
        otp_code = create_user_otp(db, user, "login")
        
        # Send OTP email
        await send_otp_email(user.email, otp_code, "login")
        
        return {"message": "OTP sent to your email. Use /verify-otp to complete login."}

@router.post("/admin-login")
async def admin_login(
    email: str = Form(...),
    password: str = Form(...),
    db: Session = Depends(get_db)
):
    """Admin login with form data - returns token and user info"""
    # Password login
    user = authenticate_user(db, email, password)
    if not user or not user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials or insufficient permissions"
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
    access_token = create_access_token(
        subject=user.id, expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "is_admin": user.is_admin,
            "is_staff": user.is_staff,
            "is_active": user.is_active,
            "is_verified": user.is_verified
        }
    }

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_user)
):
    """Get current user information"""
    return current_user

@router.post("/logout")
async def logout():
    """Logout user (client should discard token)"""
    return {"message": "Logged out successfully"}
