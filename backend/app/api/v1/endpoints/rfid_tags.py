from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Optional
from uuid import UUID

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.models.rfid import RFIDTag

router = APIRouter()

@router.get("/")
async def list_tags(
    epc: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_active_user),
):
    q = select(RFIDTag)
    if epc:
        q = q.where(RFIDTag.epc.ilike(f"%{epc}%"))
    result = await db.execute(q.limit(200))
    tags = result.scalars().all()
    return [{"id": str(t.id), "epc": t.epc, "status": t.status, "last_seen": t.last_seen} for t in tags]

@router.get("/{epc}/history")
async def tag_history(epc: str, db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    from app.models.rfid import RFIDReadEvent
    result = await db.execute(
        select(RFIDReadEvent).where(RFIDReadEvent.epc == epc).order_by(RFIDReadEvent.timestamp.desc()).limit(100)
    )
    events = result.scalars().all()
    return [{"timestamp": e.timestamp, "rssi": e.rssi, "antenna": e.antenna_number, "reader_id": str(e.reader_id)} for e in events]
