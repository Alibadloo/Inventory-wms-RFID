from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from uuid import UUID

from app.core.database import get_db
from app.core.deps import get_current_active_user, require_manager_or_above
from app.models.user import User
from app.models.warehouse import Warehouse, Zone, Location
from app.schemas.warehouse import (
    WarehouseCreate, WarehouseUpdate, WarehouseResponse,
    ZoneCreate, ZoneResponse, LocationCreate, LocationResponse
)

router = APIRouter()

@router.get("/", response_model=List[WarehouseResponse])
async def list_warehouses(db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    result = await db.execute(select(Warehouse).where(Warehouse.is_active == True))
    return result.scalars().all()

@router.post("/", response_model=WarehouseResponse, status_code=201)
async def create_warehouse(
    payload: WarehouseCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_manager_or_above()),
):
    wh = Warehouse(**payload.model_dump())
    db.add(wh)
    await db.commit()
    await db.refresh(wh)
    return wh

@router.get("/{wh_id}", response_model=WarehouseResponse)
async def get_warehouse(wh_id: UUID, db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    result = await db.execute(select(Warehouse).where(Warehouse.id == wh_id))
    wh = result.scalar_one_or_none()
    if not wh:
        raise HTTPException(404, "انبار یافت نشد")
    return wh

@router.put("/{wh_id}", response_model=WarehouseResponse)
async def update_warehouse(
    wh_id: UUID, payload: WarehouseUpdate,
    db: AsyncSession = Depends(get_db), _=Depends(require_manager_or_above()),
):
    result = await db.execute(select(Warehouse).where(Warehouse.id == wh_id))
    wh = result.scalar_one_or_none()
    if not wh:
        raise HTTPException(404, "انبار یافت نشد")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(wh, k, v)
    await db.commit()
    await db.refresh(wh)
    return wh

# Zones
@router.get("/{wh_id}/zones", response_model=List[ZoneResponse])
async def list_zones(wh_id: UUID, db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    result = await db.execute(select(Zone).where(Zone.warehouse_id == wh_id))
    return result.scalars().all()

@router.post("/{wh_id}/zones", response_model=ZoneResponse, status_code=201)
async def create_zone(
    wh_id: UUID, payload: ZoneCreate,
    db: AsyncSession = Depends(get_db), _=Depends(require_manager_or_above()),
):
    zone = Zone(**payload.model_dump(), warehouse_id=wh_id)
    db.add(zone)
    await db.commit()
    await db.refresh(zone)
    return zone
