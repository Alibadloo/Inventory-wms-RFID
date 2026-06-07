from sqlalchemy import Column, String, Boolean, Enum, DateTime, ForeignKey, Integer, Text, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
import enum
from app.core.database import Base


class PrinterStatus(str, enum.Enum):
    ONLINE = "online"
    OFFLINE = "offline"
    ERROR = "error"
    PRINTING = "printing"


class ZebraPrinter(Base):
    __tablename__ = "zebra_printers"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    warehouse_id = Column(UUID(as_uuid=True), ForeignKey("warehouses.id"), nullable=False)
    name = Column(String(255), nullable=False)
    ip_address = Column(String(45), nullable=False)
    port = Column(Integer, default=9100)
    model = Column(String(100))
    label_width_mm = Column(Integer, default=100)
    label_height_mm = Column(Integer, default=50)
    dpi = Column(Integer, default=203)
    label_template = Column(Text)  # ZPL template
    label_config = Column(JSON, default={})  # Fields to print
    status = Column(Enum(PrinterStatus), default=PrinterStatus.OFFLINE)
    last_seen = Column(DateTime(timezone=True), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    print_jobs = relationship("PrintJob", back_populates="printer")


class PrintJob(Base):
    __tablename__ = "print_jobs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    printer_id = Column(UUID(as_uuid=True), ForeignKey("zebra_printers.id"), nullable=False)
    epc = Column(String(255))
    barcode = Column(String(100))
    zpl_content = Column(Text)
    job_data = Column(JSON)
    status = Column(String(50), default="pending")
    error_message = Column(Text)
    printed_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)

    printer = relationship("ZebraPrinter", back_populates="print_jobs")
