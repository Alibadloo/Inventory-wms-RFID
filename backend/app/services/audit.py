from sqlalchemy.ext.asyncio import AsyncSession
from app.models.audit import AuditLog
from typing import Optional
from uuid import UUID
import logging

logger = logging.getLogger(__name__)

class AuditService:
    async def log(
        self,
        db: AsyncSession,
        user_id: Optional[UUID],
        action: str,
        resource_type: str = None,
        resource_id: str = None,
        old_value: dict = None,
        new_value: dict = None,
        ip_address: str = None,
        details: str = None,
    ):
        try:
            log = AuditLog(
                user_id=user_id,
                action=action,
                resource_type=resource_type,
                resource_id=resource_id,
                old_value=old_value,
                new_value=new_value,
                ip_address=ip_address,
                details=details,
            )
            db.add(log)
            await db.flush()
        except Exception as e:
            logger.error(f"Audit log error: {e}")

audit_service = AuditService()
