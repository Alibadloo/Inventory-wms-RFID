from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime
from app.models.rfid import ReaderProtocol, ReaderStatus, TagStatus

class RFIDReaderCreate(BaseModel):
    warehouse_id: UUID
    zone_id: Optional[UUID] = None
    name: str
    ip_address: str
    port: int
    brand: Optional[str] = None
    model: Optional[str] = None
    protocol: ReaderProtocol = ReaderProtocol.TCP
    antenna_count: int = 4
    rssi_min: float = -80.0
    rssi_max: float = 0.0
    dedup_seconds: int = 5

class RFIDReaderUpdate(BaseModel):
    name: Optional[str] = None
    zone_id: Optional[UUID] = None
    rssi_min: Optional[float] = None
    rssi_max: Optional[float] = None
    dedup_seconds: Optional[int] = None
    is_active: Optional[bool] = None

class RFIDReaderResponse(BaseModel):
    id: UUID
    warehouse_id: UUID
    zone_id: Optional[UUID]
    name: str
    ip_address: str
    port: int
    brand: Optional[str]
    model: Optional[str]
    protocol: ReaderProtocol
    antenna_count: int
    rssi_min: float
    rssi_max: float
    dedup_seconds: int
    status: ReaderStatus
    last_seen: Optional[datetime]
    is_active: bool
    class Config:
        from_attributes = True

class RFIDTagResponse(BaseModel):
    id: UUID
    epc: str
    status: TagStatus
    last_rssi: Optional[float]
    last_seen: Optional[datetime]
    class Config:
        from_attributes = True

class RFIDReadEventCreate(BaseModel):
    epc: str
    reader_id: UUID
    antenna_number: int
    rssi: float
