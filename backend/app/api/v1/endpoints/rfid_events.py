from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
from datetime import datetime

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.models.rfid import RFIDReadEvent

router = APIRouter()

@router.get("/")
async def list_events(
    limit: int = Query(100, le=1000),
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_active_user),
):
    result = await db.execute(
        select(RFIDReadEvent).order_by(RFIDReadEvent.timestamp.desc()).limit(limit)
    )
    events = result.scalars().all()
    return [{"id": str(e.id), "epc": e.epc, "rssi": e.rssi, "antenna": e.antenna_number, "timestamp": e.timestamp} for e in events]
