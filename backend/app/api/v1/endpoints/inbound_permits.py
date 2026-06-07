from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List, Optional
from uuid import UUID, uuid4
from datetime import datetime
import re

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.models.permit import InboundPermit, PermitItem, PermitStatus
from app.models.user import User
from app.schemas.permit import InboundPermitCreate, InboundPermitUpdate, InboundPermitResponse

router = APIRouter()

def generate_permit_number(prefix="IN"):
    return f"{prefix}-{datetime.utcnow().strftime('%Y%m%d')}-{str(uuid4())[:8].upper()}"

@router.get("/", response_model=List[InboundPermitResponse])
async def list_inbound_permits(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    result = await db.execute(select(InboundPermit).order_by(InboundPermit.created_at.desc()))
    return result.scalars().all()

@router.post("/", response_model=InboundPermitResponse, status_code=201)
async def create_inbound_permit(
    payload: InboundPermitCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    permit = InboundPermit(
        **payload.model_dump(exclude={"items"}),
        permit_number=generate_permit_number("IN"),
        created_by=current_user.id,
    )
    db.add(permit)
    await db.flush()
    for item_data in payload.items:
        item = PermitItem(**item_data.model_dump(), inbound_permit_id=permit.id)
        db.add(item)
    await db.commit()
    await db.refresh(permit)
    return permit

@router.get("/{permit_id}", response_model=InboundPermitResponse)
async def get_inbound_permit(
    permit_id: UUID, db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user),
):
    result = await db.execute(select(InboundPermit).where(InboundPermit.id == permit_id))
    permit = result.scalar_one_or_none()
    if not permit:
        raise HTTPException(404, "مجوز ورود یافت نشد")
    return permit

@router.put("/{permit_id}/status")
async def update_permit_status(
    permit_id: UUID,
    status: PermitStatus,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    result = await db.execute(select(InboundPermit).where(InboundPermit.id == permit_id))
    permit = result.scalar_one_or_none()
    if not permit:
        raise HTTPException(404, "مجوز یافت نشد")
    permit.status = status
    if status == PermitStatus.APPROVED:
        permit.approved_by = current_user.id
        permit.approved_at = datetime.utcnow()
    elif status == PermitStatus.COMPLETED:
        permit.completed_at = datetime.utcnow()
    await db.commit()
    return {"status": "updated"}

@router.post("/{permit_id}/scan")
async def scan_item(
    permit_id: UUID,
    barcode: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    result = await db.execute(
        select(PermitItem).where(
            PermitItem.inbound_permit_id == permit_id,
            PermitItem.barcode == barcode,
            PermitItem.is_scanned == False,
        )
    )
    item = result.scalar_one_or_none()
    if not item:
        return {"found": False, "message": "آیتم یافت نشد یا قبلاً اسکن شده"}
    item.is_scanned = True
    item.scanned_at = datetime.utcnow()
    item.scanned_by = current_user.id
    item.quantity_actual += 1
    await db.commit()
    return {"found": True, "item_id": str(item.id), "product_name": item.description}
