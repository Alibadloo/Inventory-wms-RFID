from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.models.inventory import InventoryItem, InventoryStatus
from app.models.rfid import RFIDReader, ReaderStatus
from app.models.alert import Alert
from app.models.permit import InboundPermit, OutboundPermit, PermitStatus

router = APIRouter()

@router.get("/")
async def get_dashboard(db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    # Inventory counts
    inv_result = await db.execute(
        select(InventoryItem.status, func.count().label("count")).group_by(InventoryItem.status)
    )
    inventory_stats = {row.status.value: row.count for row in inv_result.all()}

    # Readers
    readers_result = await db.execute(
        select(RFIDReader.status, func.count().label("count")).group_by(RFIDReader.status)
    )
    reader_stats = {row.status.value: row.count for row in readers_result.all()}

    # Unread alerts
    alert_result = await db.execute(
        select(func.count()).select_from(Alert).where(Alert.is_read == False)
    )
    unread_alerts = alert_result.scalar()

    # Active permits
    inbound_result = await db.execute(
        select(func.count()).select_from(InboundPermit).where(
            InboundPermit.status.in_([PermitStatus.APPROVED, PermitStatus.IN_PROGRESS])
        )
    )
    outbound_result = await db.execute(
        select(func.count()).select_from(OutboundPermit).where(
            OutboundPermit.status.in_([PermitStatus.APPROVED, PermitStatus.IN_PROGRESS])
        )
    )

    total_inventory = sum(inventory_stats.values())

    return {
        "inventory": {
            "total": total_inventory,
            "in_stock": inventory_stats.get("in_stock", 0),
            "reserved": inventory_stats.get("reserved", 0),
            "shipped": inventory_stats.get("shipped", 0),
        },
        "readers": {
            "online": reader_stats.get("online", 0),
            "offline": reader_stats.get("offline", 0),
            "total": sum(reader_stats.values()),
        },
        "alerts": {"unread": unread_alerts},
        "permits": {
            "active_inbound": inbound_result.scalar(),
            "active_outbound": outbound_result.scalar(),
        },
    }
