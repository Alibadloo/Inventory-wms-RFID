from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional
from datetime import datetime, date

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.models.inventory import InventoryItem, InventoryMovement, MovementType
from app.models.rfid import RFIDReadEvent
from app.models.audit import AuditLog

router = APIRouter()

@router.get("/inventory")
async def inventory_report(
    warehouse_id: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_active_user),
):
    q = select(InventoryItem)
    if warehouse_id:
        q = q.where(InventoryItem.warehouse_id == warehouse_id)
    result = await db.execute(q.limit(1000))
    items = result.scalars().all()
    return {"count": len(items), "items": [
        {"id": str(i.id), "product_id": str(i.product_id), "status": i.status, "serial_number": i.serial_number, "received_at": i.received_at}
        for i in items
    ]}

@router.get("/movements")
async def movements_report(
    movement_type: Optional[MovementType] = Query(None),
    limit: int = Query(100, le=500),
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_active_user),
):
    q = select(InventoryMovement).order_by(InventoryMovement.created_at.desc())
    if movement_type:
        q = q.where(InventoryMovement.movement_type == movement_type)
    result = await db.execute(q.limit(limit))
    items = result.scalars().all()
    return {"count": len(items), "items": [
        {"id": str(i.id), "type": i.movement_type, "created_at": i.created_at}
        for i in items
    ]}

@router.get("/rfid-events")
async def rfid_events_report(
    limit: int = Query(200, le=1000),
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_active_user),
):
    result = await db.execute(
        select(RFIDReadEvent).order_by(RFIDReadEvent.timestamp.desc()).limit(limit)
    )
    events = result.scalars().all()
    return {"count": len(events), "events": [
        {"epc": e.epc, "rssi": e.rssi, "timestamp": e.timestamp, "reader_id": str(e.reader_id)}
        for e in events
    ]}

@router.get("/audit")
async def audit_report(
    limit: int = Query(100, le=500),
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_active_user),
):
    result = await db.execute(
        select(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit)
    )
    logs = result.scalars().all()
    return {"count": len(logs), "logs": [
        {"id": str(l.id), "action": l.action, "resource_type": l.resource_type, "ip_address": l.ip_address, "created_at": l.created_at}
        for l in logs
    ]}
