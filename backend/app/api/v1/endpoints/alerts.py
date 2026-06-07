from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from typing import Optional
from uuid import UUID

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.models.alert import Alert

router = APIRouter()

@router.get("/")
async def list_alerts(
    unread_only: bool = Query(False),
    limit: int = Query(50, le=200),
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_active_user),
):
    q = select(Alert).order_by(Alert.created_at.desc())
    if unread_only:
        q = q.where(Alert.is_read == False)
    result = await db.execute(q.limit(limit))
    alerts = result.scalars().all()
    return [
        {"id": str(a.id), "alert_type": a.alert_type, "severity": a.severity,
         "title": a.title, "message": a.message, "is_read": a.is_read, "created_at": a.created_at}
        for a in alerts
    ]

@router.put("/{alert_id}/read")
async def mark_read(alert_id: UUID, db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    await db.execute(update(Alert).where(Alert.id == alert_id).values(is_read=True))
    await db.commit()
    return {"ok": True}

@router.put("/read-all")
async def mark_all_read(db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    await db.execute(update(Alert).values(is_read=True))
    await db.commit()
    return {"ok": True}
