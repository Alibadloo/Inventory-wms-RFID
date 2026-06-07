from sqlalchemy import Column, String, Boolean, Enum, DateTime, ForeignKey, Float, Integer, Text, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum
from app.core.database import Base


class InventoryStatus(str, enum.Enum):
    IN_STOCK = "in_stock"
    RESERVED = "reserved"
    SHIPPED = "shipped"
    QUARANTINE = "quarantine"
    DAMAGED = "damaged"
    LOST = "lost"


class MovementType(str, enum.Enum):
    INBOUND = "inbound"
    OUTBOUND = "outbound"
    TRANSFER = "transfer"
    ADJUSTMENT = "adjustment"
    RETURN = "return"


class InventoryItem(Base):
    __tablename__ = "inventory_items"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    product_id = Column(UUID(as_uuid=True), ForeignKey("products.id"), nullable=False)
    warehouse_id = Column(UUID(as_uuid=True), ForeignKey("warehouses.id"), nullable=False)
    location_id = Column(UUID(as_uuid=True), ForeignKey("locations.id"), nullable=True)
    inbound_permit_id = Column(UUID(as_uuid=True), ForeignKey("inbound_permits.id"), nullable=True)
    serial_number = Column(String(255), index=True)
    lot_number = Column(String(100))
    status = Column(Enum(InventoryStatus), default=InventoryStatus.IN_STOCK)
    quantity = Column(Integer, default=1)
    customs_declaration = Column(String(100))
    attributes = Column(JSON)
    received_at = Column(DateTime(timezone=True), server_default=func.now())
    shipped_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    product = relationship("Product", back_populates="inventory_items")
    warehouse = relationship("Warehouse", back_populates="inventory")
    location = relationship("Location", back_populates="inventory_items")
    inbound_permit = relationship("InboundPermit", back_populates="inventory_items")
    rfid_tag = relationship("RFIDTag", back_populates="inventory_item", uselist=False)
    movements = relationship("InventoryMovement", back_populates="inventory_item")


class InventoryMovement(Base):
    __tablename__ = "inventory_movements"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    inventory_item_id = Column(UUID(as_uuid=True), ForeignKey("inventory_items.id"), nullable=False)
    movement_type = Column(Enum(MovementType), nullable=False)
    from_location_id = Column(UUID(as_uuid=True), ForeignKey("locations.id"), nullable=True)
    to_location_id = Column(UUID(as_uuid=True), ForeignKey("locations.id"), nullable=True)
    from_zone_id = Column(UUID(as_uuid=True), ForeignKey("zones.id"), nullable=True)
    to_zone_id = Column(UUID(as_uuid=True), ForeignKey("zones.id"), nullable=True)
    triggered_by = Column(String(50))  # rfid, manual, system
    rfid_event_id = Column(UUID(as_uuid=True), ForeignKey("rfid_read_events.id"), nullable=True)
    performed_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    inventory_item = relationship("InventoryItem", back_populates="movements")
    from_location = relationship("Location", foreign_keys=[from_location_id])
    to_location = relationship("Location", foreign_keys=[to_location_id])
