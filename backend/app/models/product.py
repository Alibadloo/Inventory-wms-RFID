from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, Float, Integer, Text, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
from app.core.database import Base


class ProductCategory(Base):
    __tablename__ = "product_categories"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    code = Column(String(50), unique=True, nullable=False)
    parent_id = Column(UUID(as_uuid=True), ForeignKey("product_categories.id"), nullable=True)
    description = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    products = relationship("Product", back_populates="category")
    children = relationship("ProductCategory")


class Product(Base):
    __tablename__ = "products"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    category_id = Column(UUID(as_uuid=True), ForeignKey("product_categories.id"), nullable=True)
    name = Column(String(500), nullable=False)
    name_en = Column(String(500))
    model = Column(String(255), index=True)
    sku = Column(String(100), unique=True, index=True)
    barcode = Column(String(100), index=True)
    description = Column(Text)
    unit = Column(String(50), default="عدد")
    weight = Column(Float)
    dimensions = Column(JSON)  # {length, width, height}
    customs_code = Column(String(100))  # HS Code
    origin_country = Column(String(100))
    attributes = Column(JSON)  # Dynamic attributes from customs file
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    category = relationship("ProductCategory", back_populates="products")
    rfid_tags = relationship("RFIDTag", back_populates="product")
    inventory_items = relationship("InventoryItem", back_populates="product")
    permit_items = relationship("PermitItem", back_populates="product")
