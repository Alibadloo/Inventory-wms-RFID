from pydantic import BaseModel
from typing import Optional, Dict, Any
from uuid import UUID
from datetime import datetime

class ProductCreate(BaseModel):
    name: str
    name_en: Optional[str] = None
    model: Optional[str] = None
    sku: Optional[str] = None
    barcode: Optional[str] = None
    description: Optional[str] = None
    unit: str = "عدد"
    weight: Optional[float] = None
    customs_code: Optional[str] = None
    origin_country: Optional[str] = None
    attributes: Optional[Dict[str, Any]] = None

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    model: Optional[str] = None
    sku: Optional[str] = None
    barcode: Optional[str] = None
    is_active: Optional[bool] = None

class ProductResponse(BaseModel):
    id: UUID
    name: str
    name_en: Optional[str]
    model: Optional[str]
    sku: Optional[str]
    barcode: Optional[str]
    unit: str
    customs_code: Optional[str]
    origin_country: Optional[str]
    is_active: bool
    created_at: datetime
    class Config:
        from_attributes = True
