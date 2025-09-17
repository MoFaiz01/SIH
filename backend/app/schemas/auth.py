from pydantic import BaseModel, EmailStr
from typing import Optional

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class OTPRequest(BaseModel):
    email: EmailStr
    purpose: str = "login"  # 'registration', 'login', 'password_reset'

class OTPVerify(BaseModel):
    email: EmailStr
    otp_code: str
    purpose: str = "login"
