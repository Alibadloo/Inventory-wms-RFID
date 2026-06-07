from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.user import IPAllowList
import ipaddress
import logging

logger = logging.getLogger(__name__)

class IPFilterService:
    async def is_ip_allowed(self, ip: str, db: AsyncSession = None) -> bool:
        if db is None:
            return True
        try:
            # Check blocked list first
            blocked = await db.execute(
                select(IPAllowList).where(IPAllowList.ip_address == ip, IPAllowList.is_blocked == True)
            )
            if blocked.scalar_one_or_none():
                return False
            # Check allowed list
            allowed = await db.execute(
                select(IPAllowList).where(IPAllowList.is_blocked == False)
            )
            allowed_ips = [r.ip_address for r in allowed.scalars().all()]
            if not allowed_ips:
                return True  # No whitelist = allow all
            return ip in allowed_ips
        except Exception as e:
            logger.error(f"IP filter error: {e}")
            return True

ip_filter_service = IPFilterService()
