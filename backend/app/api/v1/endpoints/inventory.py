from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional
from uuid import UUID

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.models.inventory import InventoryItem, InventoryStatus

router = APIRouter()

@router.get("/")
async def list_inventory(
    warehouse_id: Optional[UUID] = Query(None),
    status: Optional[InventoryStatus] = Query(None),
    limit: int = Query(100, le=1000),
    offset: int = Query(0),
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_active_user),
):
    q = select(InventoryItem)
    if warehouse_id:
        q = q.where(InventoryItem.warehouse_id == warehouse_id)
    if status:
        q = q.where(InventoryItem.status == status)
    total_result = await db.execute(select(func.count()).select_from(q.subquery()))
    total = total_result.scalar()
    result = await db.execute(q.offset(offset).limit(limit))
    items = result.scalars().all()
    return {
        "total": total,
        "items": [
            {
                "id": str(i.id),
                "product_id": str(i.product_id),
                "warehouse_id": str(i.warehouse_id),
                "serial_number": i.serial_number,
                "status": i.status,
                "received_at": i.received_at,
            }
            for i in items
        ],
    }

@router.get("/summary")
async def inventory_summary(
    warehouse_id: Optional[UUID] = Query(None),
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_active_user),
):
    q = select(InventoryItem.status, func.count().label("count"))
    if warehouse_id:
        q = q.where(InventoryItem.warehouse_id == warehouse_id)
    q = q.group_by(InventoryItem.status)
    result = await db.execute(q)
    rows = result.all()
    return {row.status.value: row.count for row in rows}
