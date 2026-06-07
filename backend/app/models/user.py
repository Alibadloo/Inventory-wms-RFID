from sqlalchemy import Column, String, Boolean, Enum, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum
from app.core.database import Base


class UserRole(str, enum.Enum):
    ADMINISTRATOR = "administrator"
    WAREHOUSE_MANAGER = "warehouse_manager"
    RECEIVING_OPERATOR = "receiving_operator"
    SHIPPING_OPERATOR = "shipping_operator"
    RFID_SUPERVISOR = "rfid_supervisor"
    SECURITY_OFFICER = "security_officer"
    AUDITOR = "auditor"
    READ_ONLY = "read_only"


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    full_name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.READ_ONLY)
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    warehouse_id = Column(UUID(as_uuid=True), ForeignKey("warehouses.id"), nullable=True)
    last_login = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    warehouse = relationship("Warehouse", back_populates="users")
    audit_logs = relationship("AuditLog", back_populates="user")


class IPAllowList(Base):
    __tablename__ = "ip_allowlist"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    ip_address = Column(String(45), nullable=False)
    is_blocked = Column(Boolean, default=False)
    description = Column(String(255))
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
