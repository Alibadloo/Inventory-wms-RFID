from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from typing import List, Optional
from uuid import UUID
from pydantic import BaseModel
from datetime import datetime

from app.core.database import get_db
from app.core.deps import get_current_active_user

router = APIRouter()

class ProductCreate(BaseModel):
    name: str
    name_en: Optional[str] = None
    model: Optional[str] = None
    sku: Optional[str] = None
    barcode: Optional[str] = None
    description: Optional[str] = None
    unit: str = "عدد"
    customs_code: Optional[str] = None
    origin_country: Optional[str] = None

class ProductResponse(BaseModel):
    id: UUID
    name: str
    model: Optional[str]
    sku: Optional[str]
    barcode: Optional[str]
    unit: str
    is_active: bool
    class Config:
        from_attributes = True

from app.models.product import Product

@router.get("/", response_model=List[ProductResponse])
async def list_products(
    search: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_active_user),
):
    q = select(Product).where(Product.is_active == True)
    if search:
        q = q.where(or_(
            Product.name.ilike(f"%{search}%"),
            Product.model.ilike(f"%{search}%"),
            Product.barcode.ilike(f"%{search}%"),
        ))
    result = await db.execute(q.limit(100))
    return result.scalars().all()

@router.post("/", response_model=ProductResponse, status_code=201)
async def create_product(
    payload: ProductCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_active_user),
):
    product = Product(**payload.model_dump())
    db.add(product)
    await db.commit()
    await db.refresh(product)
    return product

@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(product_id: UUID, db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    result = await db.execute(select(Product).where(Product.id == product_id))
    p = result.scalar_one_or_none()
    if not p:
        raise HTTPException(404, "کالا یافت نشد")
    return p
