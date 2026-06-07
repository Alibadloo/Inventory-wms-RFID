from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime
from app.models.permit import PermitStatus

class PermitItemCreate(BaseModel):
    product_id: Optional[UUID] = None
    description: Optional[str] = None
    model: Optional[str] = None
    serial_number: Optional[str] = None
    barcode: Optional[str] = None
    quantity_expected: int = 1
    unit: str = "عدد"
    attributes: Optional[Dict[str, Any]] = None

class PermitItemResponse(BaseModel):
    id: UUID
    product_id: Optional[UUID]
    description: Optional[str]
    model: Optional[str]
    serial_number: Optional[str]
    barcode: Optional[str]
    quantity_expected: int
    quantity_actual: int
    is_scanned: bool
    rfid_epc: Optional[str]
    class Config:
        from_attributes = True

class InboundPermitCreate(BaseModel):
    warehouse_id: UUID
    supplier: Optional[str] = None
    bill_of_lading: Optional[str] = None
    truck_number: Optional[str] = None
    driver_name: Optional[str] = None
    driver_phone: Optional[str] = None
    customs_declaration: Optional[str] = None
    dynamic_fields: Dict[str, Any] = {}
    notes: Optional[str] = None
    items: List[PermitItemCreate] = []

class InboundPermitUpdate(BaseModel):
    status: Optional[PermitStatus] = None
    supplier: Optional[str] = None
    truck_number: Optional[str] = None
    driver_name: Optional[str] = None
    notes: Optional[str] = None
    dynamic_fields: Optional[Dict[str, Any]] = None

class InboundPermitResponse(BaseModel):
    id: UUID
    permit_number: str
    warehouse_id: UUID
    status: PermitStatus
    permit_date: datetime
    supplier: Optional[str]
    bill_of_lading: Optional[str]
    truck_number: Optional[str]
    driver_name: Optional[str]
    customs_declaration: Optional[str]
    dynamic_fields: Dict[str, Any]
    notes: Optional[str]
    created_at: datetime
    class Config:
        from_attributes = True

class OutboundPermitCreate(BaseModel):
    warehouse_id: UUID
    customer_name: Optional[str] = None
    destination: Optional[str] = None
    driver_name: Optional[str] = None
    vehicle_plate: Optional[str] = None
    transport_company: Optional[str] = None
    dynamic_fields: Dict[str, Any] = {}
    notes: Optional[str] = None
    items: List[PermitItemCreate] = []

class OutboundPermitResponse(BaseModel):
    id: UUID
    permit_number: str
    warehouse_id: UUID
    status: PermitStatus
    permit_date: datetime
    customer_name: Optional[str]
    destination: Optional[str]
    vehicle_plate: Optional[str]
    dynamic_fields: Dict[str, Any]
    created_at: datetime
    class Config:
        from_attributes = True
