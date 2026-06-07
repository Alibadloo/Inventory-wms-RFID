from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from uuid import UUID

from app.core.database import get_db
from app.core.deps import get_current_active_user, require_admin
from app.core.security import get_password_hash
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate, UserResponse

router = APIRouter()

@router.get("/", response_model=List[UserResponse])
async def list_users(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin()),
):
    result = await db.execute(select(User).order_by(User.created_at.desc()))
    return result.scalars().all()

@router.post("/", response_model=UserResponse, status_code=201)
async def create_user(
    payload: UserCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin()),
):
    existing = await db.execute(select(User).where(User.username == payload.username))
    if existing.scalar_one_or_none():
        raise HTTPException(400, "نام کاربری تکراری است")
    user = User(
        username=payload.username,
        email=payload.email,
        full_name=payload.full_name,
        role=payload.role,
        hashed_password=get_password_hash(payload.password),
        warehouse_id=payload.warehouse_id,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_active_user)):
    return current_user

@router.get("/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin()),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(404, "کاربر یافت نشد")
    return user

@router.put("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: UUID,
    payload: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin()),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(404, "کاربر یافت نشد")
    for field, value in payload.model_dump(exclude_unset=True).items():
        if field == "password" and value:
            user.hashed_password = get_password_hash(value)
        elif field != "password":
            setattr(user, field, value)
    await db.commit()
    await db.refresh(user)
    return user

@router.delete("/{user_id}", status_code=204)
async def delete_user(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin()),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(404, "کاربر یافت نشد")
    await db.delete(user)
    await db.commit()


# IP Allowlist management
from app.models.user import IPAllowList
from pydantic import BaseModel as PBM

class IPCreate(PBM):
    ip_address: str
    is_blocked: bool = False
    description: str = ""

@router.get("/ip-list")
async def list_ip_allowlist(
    db: AsyncSession = Depends(get_db),
    _=Depends(require_admin()),
):
    result = await db.execute(select(IPAllowList))
    return [{"id": str(i.id), "ip_address": i.ip_address, "is_blocked": i.is_blocked, "description": i.description} for i in result.scalars().all()]

@router.post("/ip-list", status_code=201)
async def add_ip(
    payload: IPCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin()),
):
    entry = IPAllowList(ip_address=payload.ip_address, is_blocked=payload.is_blocked, description=payload.description, created_by=current_user.id)
    db.add(entry)
    await db.commit()
    return {"id": str(entry.id), "ip_address": entry.ip_address}

@router.delete("/ip-list/{entry_id}", status_code=204)
async def remove_ip(entry_id: UUID, db: AsyncSession = Depends(get_db), _=Depends(require_admin())):
    result = await db.execute(select(IPAllowList).where(IPAllowList.id == entry_id))
    entry = result.scalar_one_or_none()
    if entry:
        await db.delete(entry)
        await db.commit()
