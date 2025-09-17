from datetime import datetime, timedelta
from typing import Optional
from fastapi import Depends, HTTPException, status, Request, Cookie
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import Union

from ..core.database import get_db
from ..core.security import verify_token, verify_password, get_password_hash, generate_otp
from ..models import User, OTP
from ..schemas.auth import TokenData

security = HTTPBearer()

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """Get current authenticated user from JWT token"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        user_id = verify_token(credentials.credentials)
        if user_id is None:
            raise credentials_exception
    except Exception:
        raise credentials_exception
    
    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None:
        raise credentials_exception
    
    # Update last login time
    user.last_login = datetime.utcnow()
    db.commit()
    
    return user

async def get_current_admin_user(current_user: User = Depends(get_current_user)) -> User:
    """Get current user and verify admin privileges"""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    return current_user

def authenticate_user(db: Session, email: str, password: str) -> Optional[User]:
    """Authenticate user with email and password"""
    user = db.query(User).filter(User.email == email).first()
    if not user or not user.hashed_password:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user

def create_user_otp(db: Session, user: User, purpose: str = "login") -> str:
    """Create OTP for user"""
    # Generate OTP
    otp_code = generate_otp()
    
    # Calculate expiration (10 minutes from now)
    expires_at = datetime.utcnow() + timedelta(minutes=10)
    
    # Create OTP record
    otp = OTP(
        user_id=user.id,
        code=otp_code,
        purpose=purpose,
        expires_at=expires_at
    )
    
    db.add(otp)
    db.commit()
    
    return otp_code

def verify_otp(db: Session, email: str, otp_code: str, purpose: str = "login") -> Optional[User]:
    """Verify OTP and return user if valid"""
    # Get user
    user = db.query(User).filter(User.email == email).first()
    if not user:
        return None
    
    # Find valid OTP
    otp = db.query(OTP).filter(
        and_(
            OTP.user_id == user.id,
            OTP.code == otp_code,
            OTP.purpose == purpose,
            OTP.is_used == False,
            OTP.expires_at > datetime.utcnow()
        )
    ).first()
    
    if not otp:
        return None
    
    # Mark OTP as used
    otp.is_used = True
    otp.used_at = datetime.utcnow()
    
    # Mark user as verified if this is registration OTP
    if purpose == "registration":
        user.is_verified = True
    
    db.commit()
    
    return user

async def get_current_admin_web_user(
    request: Request,
    admin_token: Optional[str] = Cookie(None),
    db: Session = Depends(get_db)
) -> User:
    """Get current admin user from web session cookie"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Please login to access admin panel",
    )
    
    if not admin_token:
        raise credentials_exception
    
    try:
        user_id = verify_token(admin_token)
        if user_id is None:
            raise credentials_exception
    except Exception:
        raise credentials_exception
    
    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None or not user.is_admin:
        raise credentials_exception
    
    # Update last login time
    user.last_login = datetime.utcnow()
    db.commit()
    
    return user

def create_user(db: Session, email: str, full_name: str, password: Optional[str] = None) -> User:
    """Create new user"""
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create user
    user_data = {
        "email": email,
        "full_name": full_name,
        "is_verified": False,
    }
    
    if password:
        user_data["hashed_password"] = get_password_hash(password)
    
    user = User(**user_data)
    db.add(user)
    db.commit()
    db.refresh(user)
    
    return user
