from pydantic import BaseModel, EmailStr
from typing import Optional
from uuid import UUID
from datetime import datetime
from app.models.user import UserRole

class UserBase(BaseModel):
    username: str
    email: EmailStr
    full_name: str
    role: UserRole
    is_active: bool = True

class UserCreate(UserBase):
    password: str
    warehouse_id: Optional[UUID] = None

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    role: Optional[UserRole] = None
    is_active: Optional[bool] = None
    password: Optional[str] = None
    warehouse_id: Optional[UUID] = None

class UserResponse(UserBase):
    id: UUID
    warehouse_id: Optional[UUID]
    last_login: Optional[datetime]
    created_at: datetime
    class Config:
        from_attributes = True
