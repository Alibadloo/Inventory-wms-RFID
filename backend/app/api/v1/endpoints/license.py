from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
import hashlib, platform, uuid

from app.core.database import get_db
from app.core.deps import require_admin
from app.models.license import License

router = APIRouter()

class LicenseActivate(BaseModel):
    license_key: str
    activation_type: str = "offline"

def get_hardware_fingerprint() -> str:
    machine_id = platform.node() + platform.machine()
    return hashlib.sha256(machine_id.encode()).hexdigest()[:32]

@router.get("/status")
async def license_status(db: AsyncSession = Depends(get_db), _=Depends(require_admin())):
    result = await db.execute(select(License).where(License.is_active == True))
    lic = result.scalar_one_or_none()
    if not lic:
        return {"licensed": False, "message": "لایسنس فعال یافت نشد"}
    from datetime import datetime
    expired = lic.valid_until and lic.valid_until < datetime.utcnow()
    return {
        "licensed": not expired,
        "customer_name": lic.customer_name,
        "max_users": lic.max_users,
        "max_readers": lic.max_readers,
        "max_warehouses": lic.max_warehouses,
        "valid_until": lic.valid_until,
        "expired": expired,
    }

@router.post("/activate")
async def activate_license(
    payload: LicenseActivate,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_admin()),
):
    fingerprint = get_hardware_fingerprint()
    lic = License(
        license_key=payload.license_key,
        hardware_fingerprint=fingerprint,
        activation_type=payload.activation_type,
        is_active=True,
    )
    db.add(lic)
    await db.commit()
    return {"activated": True, "fingerprint": fingerprint}
