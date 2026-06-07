from sqlalchemy import Column, String, Boolean, Enum, DateTime, ForeignKey, Float, Integer, Text, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum
from app.core.database import Base


class ReaderProtocol(str, enum.Enum):
    UDP = "udp"
    TCP = "tcp"


class ReaderStatus(str, enum.Enum):
    ONLINE = "online"
    OFFLINE = "offline"
    ERROR = "error"
    MAINTENANCE = "maintenance"


class TagStatus(str, enum.Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    UNKNOWN = "unknown"
    UNAUTHORIZED = "unauthorized"


class RFIDReader(Base):
    __tablename__ = "rfid_readers"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    warehouse_id = Column(UUID(as_uuid=True), ForeignKey("warehouses.id"), nullable=False)
    zone_id = Column(UUID(as_uuid=True), ForeignKey("zones.id"), nullable=True)
    name = Column(String(255), nullable=False)
    ip_address = Column(String(45), nullable=False)
    port = Column(Integer, nullable=False)
    brand = Column(String(100))
    model = Column(String(100))
    protocol = Column(Enum(ReaderProtocol), default=ReaderProtocol.TCP)
    antenna_count = Column(Integer, default=4)
    rssi_min = Column(Float, default=-80.0)
    rssi_max = Column(Float, default=0.0)
    dedup_seconds = Column(Integer, default=5)
    status = Column(Enum(ReaderStatus), default=ReaderStatus.OFFLINE)
    last_seen = Column(DateTime(timezone=True), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    warehouse = relationship("Warehouse", back_populates="readers")
    zone = relationship("Zone", back_populates="readers")
    antennas = relationship("RFIDAntenna", back_populates="reader", cascade="all, delete-orphan")
    read_events = relationship("RFIDReadEvent", back_populates="reader")


class RFIDAntenna(Base):
    __tablename__ = "rfid_antennas"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    reader_id = Column(UUID(as_uuid=True), ForeignKey("rfid_readers.id"), nullable=False)
    antenna_number = Column(Integer, nullable=False)
    name = Column(String(100))
    location_description = Column(String(255))
    is_active = Column(Boolean, default=True)
    tx_power = Column(Float, default=30.0)
    rx_sensitivity = Column(Float, default=-80.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    reader = relationship("RFIDReader", back_populates="antennas")


class RFIDTag(Base):
    __tablename__ = "rfid_tags"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    epc = Column(String(255), unique=True, nullable=False, index=True)
    tid = Column(String(255), nullable=True)
    product_id = Column(UUID(as_uuid=True), ForeignKey("products.id"), nullable=True)
    inventory_item_id = Column(UUID(as_uuid=True), ForeignKey("inventory_items.id"), nullable=True)
    status = Column(Enum(TagStatus), default=TagStatus.ACTIVE)
    last_reader_id = Column(UUID(as_uuid=True), ForeignKey("rfid_readers.id"), nullable=True)
    last_antenna = Column(Integer, nullable=True)
    last_rssi = Column(Float, nullable=True)
    last_seen = Column(DateTime(timezone=True), nullable=True)
    last_zone_id = Column(UUID(as_uuid=True), ForeignKey("zones.id"), nullable=True)
    printed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    product = relationship("Product", back_populates="rfid_tags")
    inventory_item = relationship("InventoryItem", back_populates="rfid_tag")
    last_reader = relationship("RFIDReader", foreign_keys=[last_reader_id])
    last_zone = relationship("Zone", foreign_keys=[last_zone_id])
    read_events = relationship("RFIDReadEvent", back_populates="tag")


class RFIDReadEvent(Base):
    __tablename__ = "rfid_read_events"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    epc = Column(String(255), nullable=False, index=True)
    tag_id = Column(UUID(as_uuid=True), ForeignKey("rfid_tags.id"), nullable=True)
    reader_id = Column(UUID(as_uuid=True), ForeignKey("rfid_readers.id"), nullable=False)
    antenna_number = Column(Integer)
    rssi = Column(Float)
    zone_id = Column(UUID(as_uuid=True), ForeignKey("zones.id"), nullable=True)
    warehouse_id = Column(UUID(as_uuid=True), ForeignKey("warehouses.id"), nullable=True)
    event_type = Column(String(50))  # read, entry, exit, movement
    raw_data = Column(JSON)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)

    tag = relationship("RFIDTag", back_populates="read_events")
    reader = relationship("RFIDReader", back_populates="read_events")
    zone = relationship("Zone")
