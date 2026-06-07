from sqlalchemy import Column, String, Boolean, Enum, DateTime, ForeignKey, Text, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
import enum
from app.core.database import Base


class AlertType(str, enum.Enum):
    UNAUTHORIZED_EXIT = "unauthorized_exit"
    UNKNOWN_EPC = "unknown_epc"
    READER_OFFLINE = "reader_offline"
    PRINTER_OFFLINE = "printer_offline"
    DUPLICATE_TAG = "duplicate_tag"
    LICENSE_EXPIRY = "license_expiry"
    SYSTEM = "system"


class AlertSeverity(str, enum.Enum):
    INFO = "info"
    WARNING = "warning"
    ERROR = "error"
    CRITICAL = "critical"


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    alert_type = Column(Enum(AlertType), nullable=False)
    severity = Column(Enum(AlertSeverity), default=AlertSeverity.WARNING)
    title = Column(String(500), nullable=False)
    message = Column(Text)
    resource_type = Column(String(100))
    resource_id = Column(String(255))
    metadata = Column(JSON)
    is_read = Column(Boolean, default=False)
    is_resolved = Column(Boolean, default=False)
    resolved_by = Column(UUID(as_uuid=True), nullable=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
