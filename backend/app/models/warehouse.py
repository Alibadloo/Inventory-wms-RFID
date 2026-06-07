from sqlalchemy import Column, String, Boolean, Enum, DateTime, ForeignKey, Float, Integer, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum
from app.core.database import Base


class ZoneType(str, enum.Enum):
    ENTRANCE = "entrance"
    QUARANTINE = "quarantine"
    SHELF = "shelf"
    PRODUCTION = "production"
    EXIT = "exit"
    STAGING = "staging"


class Warehouse(Base):
    __tablename__ = "warehouses"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    code = Column(String(50), unique=True, nullable=False)
    location = Column(String(500))
    address = Column(Text)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    zones = relationship("Zone", back_populates="warehouse", cascade="all, delete-orphan")
    users = relationship("User", back_populates="warehouse")
    readers = relationship("RFIDReader", back_populates="warehouse")
    inventory = relationship("InventoryItem", back_populates="warehouse")


class Zone(Base):
    __tablename__ = "zones"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    warehouse_id = Column(UUID(as_uuid=True), ForeignKey("warehouses.id"), nullable=False)
    name = Column(String(255), nullable=False)
    code = Column(String(50), nullable=False)
    zone_type = Column(Enum(ZoneType), nullable=False)
    description = Column(Text)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    warehouse = relationship("Warehouse", back_populates="zones")
    locations = relationship("Location", back_populates="zone", cascade="all, delete-orphan")
    readers = relationship("RFIDReader", back_populates="zone")


class Location(Base):
    __tablename__ = "locations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    zone_id = Column(UUID(as_uuid=True), ForeignKey("zones.id"), nullable=False)
    rack = Column(String(50))
    shelf = Column(String(50))
    bin = Column(String(50))
    barcode = Column(String(100), unique=True)
    capacity = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    zone = relationship("Zone", back_populates="locations")
    inventory_items = relationship("InventoryItem", back_populates="location")

    @property
    def full_code(self):
        parts = []
        if self.rack:
            parts.append(f"R{self.rack}")
        if self.shelf:
            parts.append(f"S{self.shelf}")
        if self.bin:
            parts.append(f"B{self.bin}")
        return "-".join(parts)
