from pydantic import BaseModel
from typing import Optional, Dict, Any
from uuid import UUID
from datetime import datetime
from app.models.inventory import InventoryStatus, MovementType

class InventoryItemResponse(BaseModel):
    id: UUID
    product_id: UUID
    warehouse_id: UUID
    location_id: Optional[UUID]
    serial_number: Optional[str]
    lot_number: Optional[str]
    status: InventoryStatus
    quantity: int
    customs_declaration: Optional[str]
    received_at: datetime
    class Config:
        from_attributes = True

class InventoryMovementCreate(BaseModel):
    inventory_item_id: UUID
    movement_type: MovementType
    from_location_id: Optional[UUID] = None
    to_location_id: Optional[UUID] = None
    notes: Optional[str] = None

class InventoryMovementResponse(BaseModel):
    id: UUID
    inventory_item_id: UUID
    movement_type: MovementType
    triggered_by: Optional[str]
    notes: Optional[str]
    created_at: datetime
    class Config:
        from_attributes = True
