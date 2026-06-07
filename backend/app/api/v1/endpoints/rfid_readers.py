from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from uuid import UUID

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.models.rfid import RFIDReader, ReaderStatus
from app.schemas.rfid import RFIDReaderCreate, RFIDReaderUpdate, RFIDReaderResponse
from app.services.rfid_listener import rfid_listener, ReaderConfig

router = APIRouter()

@router.get("/", response_model=List[RFIDReaderResponse])
async def list_readers(db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    result = await db.execute(select(RFIDReader))
    return result.scalars().all()

@router.post("/", response_model=RFIDReaderResponse, status_code=201)
async def create_reader(
    payload: RFIDReaderCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_active_user),
):
    reader = RFIDReader(**payload.model_dump())
    db.add(reader)
    await db.commit()
    await db.refresh(reader)
    # Start listening dynamically
    config = ReaderConfig(
        reader_id=str(reader.id),
        ip=reader.ip_address,
        port=reader.port,
        protocol=reader.protocol.value,
        rssi_min=reader.rssi_min,
        rssi_max=reader.rssi_max,
        dedup_seconds=reader.dedup_seconds,
    )
    try:
        await rfid_listener.add_reader(config)
    except Exception:
        pass
    return reader

@router.put("/{reader_id}", response_model=RFIDReaderResponse)
async def update_reader(
    reader_id: UUID, payload: RFIDReaderUpdate,
    db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user),
):
    result = await db.execute(select(RFIDReader).where(RFIDReader.id == reader_id))
    reader = result.scalar_one_or_none()
    if not reader:
        raise HTTPException(404, "Reader یافت نشد")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(reader, k, v)
    await db.commit()
    await db.refresh(reader)
    return reader

@router.delete("/{reader_id}", status_code=204)
async def delete_reader(
    reader_id: UUID, db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user),
):
    result = await db.execute(select(RFIDReader).where(RFIDReader.id == reader_id))
    reader = result.scalar_one_or_none()
    if not reader:
        raise HTTPException(404, "Reader یافت نشد")
    await rfid_listener.remove_reader(str(reader_id))
    await db.delete(reader)
    await db.commit()
