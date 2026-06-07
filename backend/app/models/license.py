from sqlalchemy import Column, String, Boolean, DateTime, Integer, Text, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
from app.core.database import Base


class License(Base):
    __tablename__ = "licenses"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    license_key = Column(String(500), unique=True, nullable=False)
    customer_name = Column(String(500))
    max_users = Column(Integer, default=10)
    max_readers = Column(Integer, default=10)
    max_warehouses = Column(Integer, default=1)
    max_epc = Column(Integer, default=100000)
    valid_from = Column(DateTime(timezone=True))
    valid_until = Column(DateTime(timezone=True))
    hardware_fingerprint = Column(String(500))  # CPU+Mainboard+MAC hash
    is_active = Column(Boolean, default=True)
    activation_type = Column(String(20), default="offline")  # online, offline
    features = Column(JSON, default={})
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    activated_at = Column(DateTime(timezone=True), nullable=True)
