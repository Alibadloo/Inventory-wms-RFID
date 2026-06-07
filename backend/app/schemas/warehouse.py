from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime
from app.models.warehouse import ZoneType

class WarehouseCreate(BaseModel):
    name: str
    code: str
    location: Optional[str] = None
    address: Optional[str] = None

class WarehouseUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    address: Optional[str] = None
    is_active: Optional[bool] = None

class WarehouseResponse(BaseModel):
    id: UUID
    name: str
    code: str
    location: Optional[str]
    address: Optional[str]
    is_active: bool
    created_at: datetime
    class Config:
        from_attributes = True

class ZoneCreate(BaseModel):
    warehouse_id: UUID
    name: str
    code: str
    zone_type: ZoneType
    description: Optional[str] = None

class ZoneResponse(BaseModel):
    id: UUID
    warehouse_id: UUID
    name: str
    code: str
    zone_type: ZoneType
    is_active: bool
    class Config:
        from_attributes = True

class LocationCreate(BaseModel):
    zone_id: UUID
    rack: Optional[str] = None
    shelf: Optional[str] = None
    bin: Optional[str] = None
    capacity: int = 0

class LocationResponse(BaseModel):
    id: UUID
    zone_id: UUID
    rack: Optional[str]
    shelf: Optional[str]
    bin: Optional[str]
    barcode: Optional[str]
    capacity: int
    class Config:
        from_attributes = True
