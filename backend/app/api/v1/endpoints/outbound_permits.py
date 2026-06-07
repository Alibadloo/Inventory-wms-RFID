from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from uuid import UUID, uuid4
from datetime import datetime

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.models.permit import OutboundPermit, PermitItem, PermitStatus
from app.models.user import User
from app.schemas.permit import OutboundPermitCreate, OutboundPermitResponse

router = APIRouter()

def generate_permit_number():
    return f"OUT-{datetime.utcnow().strftime('%Y%m%d')}-{str(uuid4())[:8].upper()}"

@router.get("/", response_model=List[OutboundPermitResponse])
async def list_outbound_permits(db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    result = await db.execute(select(OutboundPermit).order_by(OutboundPermit.created_at.desc()))
    return result.scalars().all()

@router.post("/", response_model=OutboundPermitResponse, status_code=201)
async def create_outbound_permit(
    payload: OutboundPermitCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    permit = OutboundPermit(
        **payload.model_dump(exclude={"items"}),
        permit_number=generate_permit_number(),
        created_by=current_user.id,
    )
    db.add(permit)
    await db.flush()
    for item_data in payload.items:
        item = PermitItem(**item_data.model_dump(), outbound_permit_id=permit.id)
        db.add(item)
    await db.commit()
    await db.refresh(permit)
    return permit

@router.get("/{permit_id}", response_model=OutboundPermitResponse)
async def get_outbound_permit(permit_id: UUID, db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    result = await db.execute(select(OutboundPermit).where(OutboundPermit.id == permit_id))
    permit = result.scalar_one_or_none()
    if not permit:
        raise HTTPException(404, "مجوز خروج یافت نشد")
    return permit

@router.put("/{permit_id}/status")
async def update_status(
    permit_id: UUID, status: PermitStatus,
    db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_active_user),
):
    result = await db.execute(select(OutboundPermit).where(OutboundPermit.id == permit_id))
    permit = result.scalar_one_or_none()
    if not permit:
        raise HTTPException(404)
    permit.status = status
    if status == PermitStatus.APPROVED:
        permit.approved_by = current_user.id
        permit.approved_at = datetime.utcnow()
    await db.commit()
    return {"status": "updated"}
