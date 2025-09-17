from .user import UserCreate, UserResponse, UserLogin, UserUpdate
from .report import ReportCreate, ReportResponse, ReportUpdate
from .auth import Token, TokenData, OTPRequest, OTPVerify
from .department import DepartmentCreate, DepartmentResponse

__all__ = [
    "UserCreate", "UserResponse", "UserLogin", "UserUpdate",
    "ReportCreate", "ReportResponse", "ReportUpdate", 
    "Token", "TokenData", "OTPRequest", "OTPVerify",
    "DepartmentCreate", "DepartmentResponse"
]
