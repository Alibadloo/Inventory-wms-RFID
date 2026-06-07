from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Dict, Any
from pydantic import BaseModel

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.services.customs_file_service import customs_file_service
from app.models.custom_file import CustomFileMapping

router = APIRouter()

class MappingTemplate(BaseModel):
    name: str
    mapping: Dict[str, str]
    description: str = ""

@router.post("/analyze")
async def analyze_file(
    file: UploadFile = File(...),
    _=Depends(get_current_active_user),
):
    if not file.filename.endswith(('.xlsx', '.xls', '.csv')):
        raise HTTPException(400, "فرمت فایل پشتیبانی نمی‌شود. xlsx، xls یا csv ارسال کنید")
    content = await file.read()
    try:
        result = await customs_file_service.analyze_file(content, file.filename)
        return result
    except ValueError as e:
        raise HTTPException(400, str(e))

@router.post("/import")
async def import_file(
    file: UploadFile = File(...),
    mapping_json: str = "",
    _=Depends(get_current_active_user),
):
    import json
    content = await file.read()
    try:
        mapping = json.loads(mapping_json) if mapping_json else {}
        items = await customs_file_service.apply_mapping(content, file.filename, mapping)
        return {"imported": len(items), "items": items[:10], "total": len(items)}
    except Exception as e:
        raise HTTPException(400, str(e))

@router.get("/templates")
async def list_templates(db: AsyncSession = Depends(get_db), _=Depends(get_current_active_user)):
    result = await db.execute(select(CustomFileMapping).where(CustomFileMapping.is_template == True))
    templates = result.scalars().all()
    return [{"id": str(t.id), "name": t.name, "description": t.description} for t in templates]

@router.post("/templates")
async def save_template(
    payload: MappingTemplate,
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_active_user),
):
    template = CustomFileMapping(
        name=payload.name,
        description=payload.description,
        target_fields=payload.mapping,
        is_template=True,
    )
    db.add(template)
    await db.commit()
    await db.refresh(template)
    return {"id": str(template.id), "name": template.name}
