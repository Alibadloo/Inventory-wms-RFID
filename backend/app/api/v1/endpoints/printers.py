from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from uuid import UUID
from pydantic import BaseModel
from typing import Optional, Dict, Any

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.models.printer import ZebraPrinter
from app.services.printer_service import printer_service
from app.services.epc_service import epc_service

router = APIRouter()

class PrinterCreate(BaseModel):
    warehouse_id: UUID
    name: str
    ip_address: str
    port: int = 9100
    model: Optional[str] = None
    label_width_mm: int = 100
    label_height_mm: int = 50
    dpi: int = 203

class PrintRequest(BaseModel):
    printer_id: UUID
    epc: str
    label_data: Dict[str, Any]

@router.get("/")
async def list_printers(db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    result = await db.execute(select(ZebraPrinter).where(ZebraPrinter.is_active == True))
    printers = result.scalars().all()
    return [{"id": str(p.id), "name": p.name, "ip_address": p.ip_address, "status": p.status} for p in printers]

@router.post("/", status_code=201)
async def create_printer(payload: PrinterCreate, db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    printer = ZebraPrinter(**payload.model_dump())
    db.add(printer)
    await db.commit()
    await db.refresh(printer)
    return {"id": str(printer.id), "name": printer.name}

@router.post("/print")
async def print_rfid_label(
    payload: PrintRequest,
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_active_user),
):
    result = await db.execute(select(ZebraPrinter).where(ZebraPrinter.id == payload.printer_id))
    printer = result.scalar_one_or_none()
    if not printer:
        raise HTTPException(404, "چاپگر یافت نشد")
    
    zpl = epc_service.generate_zpl_rfid_command(
        epc=payload.epc,
        label_data=payload.label_data,
        printer_config={"label_width_mm": printer.label_width_mm, "label_height_mm": printer.label_height_mm, "dpi": printer.dpi},
    )
    success = await printer_service.send_zpl(printer.ip_address, printer.port, zpl)
    if not success:
        raise HTTPException(500, "خطا در ارسال به چاپگر")
    return {"success": True, "message": "لیبل با موفقیت چاپ شد"}

@router.post("/{printer_id}/test")
async def test_printer(printer_id: UUID, db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    result = await db.execute(select(ZebraPrinter).where(ZebraPrinter.id == printer_id))
    printer = result.scalar_one_or_none()
    if not printer:
        raise HTTPException(404)
    online = await printer_service.check_status(printer.ip_address, printer.port)
    return {"online": online}
