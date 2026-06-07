from sqlalchemy import Column, String, Boolean, Enum, DateTime, ForeignKey, Float, Integer, Text, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum
from app.core.database import Base


class PermitStatus(str, enum.Enum):
    DRAFT = "draft"
    PENDING = "pending"
    APPROVED = "approved"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class InboundPermit(Base):
    __tablename__ = "inbound_permits"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    permit_number = Column(String(100), unique=True, nullable=False, index=True)
    warehouse_id = Column(UUID(as_uuid=True), ForeignKey("warehouses.id"), nullable=False)
    status = Column(Enum(PermitStatus), default=PermitStatus.DRAFT)
    permit_date = Column(DateTime(timezone=True), server_default=func.now())
    supplier = Column(String(500))
    bill_of_lading = Column(String(100))
    truck_number = Column(String(100))
    driver_name = Column(String(255))
    driver_phone = Column(String(50))
    customs_declaration = Column(String(100))
    customs_file_id = Column(UUID(as_uuid=True), nullable=True)
    customs_file_name = Column(String(500), nullable=True)
    dynamic_fields = Column(JSON, default={})
    notes = Column(Text)
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    approved_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    approved_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    warehouse = relationship("Warehouse")
    items = relationship("PermitItem", back_populates="inbound_permit", cascade="all, delete-orphan")
    inventory_items = relationship("InventoryItem", back_populates="inbound_permit")
    creator = relationship("User", foreign_keys=[created_by])
    approver = relationship("User", foreign_keys=[approved_by])


class OutboundPermit(Base):
    __tablename__ = "outbound_permits"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    permit_number = Column(String(100), unique=True, nullable=False, index=True)
    warehouse_id = Column(UUID(as_uuid=True), ForeignKey("warehouses.id"), nullable=False)
    status = Column(Enum(PermitStatus), default=PermitStatus.DRAFT)
    permit_date = Column(DateTime(timezone=True), server_default=func.now())
    customer_name = Column(String(500))
    destination = Column(String(500))
    driver_name = Column(String(255))
    driver_phone = Column(String(50))
    vehicle_plate = Column(String(50))
    transport_company = Column(String(500))
    dynamic_fields = Column(JSON, default={})
    label_config = Column(JSON, default={})  # Logo, signatures, QR, barcode config
    notes = Column(Text)
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    approved_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    approved_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    warehouse = relationship("Warehouse")
    items = relationship("PermitItem", back_populates="outbound_permit", cascade="all, delete-orphan")
    creator = relationship("User", foreign_keys=[created_by])
    approver = relationship("User", foreign_keys=[approved_by])


class PermitItem(Base):
    __tablename__ = "permit_items"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    inbound_permit_id = Column(UUID(as_uuid=True), ForeignKey("inbound_permits.id"), nullable=True)
    outbound_permit_id = Column(UUID(as_uuid=True), ForeignKey("outbound_permits.id"), nullable=True)
    product_id = Column(UUID(as_uuid=True), ForeignKey("products.id"), nullable=True)
    inventory_item_id = Column(UUID(as_uuid=True), ForeignKey("inventory_items.id"), nullable=True)
    description = Column(String(1000))
    model = Column(String(255))
    serial_number = Column(String(255))
    barcode = Column(String(100))
    quantity_expected = Column(Integer, default=1)
    quantity_actual = Column(Integer, default=0)
    unit = Column(String(50), default="عدد")
    customs_line = Column(Integer)  # Line number in customs file
    attributes = Column(JSON)  # From customs file
    is_scanned = Column(Boolean, default=False)
    scanned_at = Column(DateTime(timezone=True), nullable=True)
    scanned_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    rfid_epc = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    inbound_permit = relationship("InboundPermit", back_populates="items")
    outbound_permit = relationship("OutboundPermit", back_populates="items")
    product = relationship("Product", back_populates="permit_items")
