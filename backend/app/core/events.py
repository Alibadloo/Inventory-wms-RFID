import logging
from app.core.database import engine, Base
from app.services.rfid_listener import rfid_listener
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, text
import asyncio

logger = logging.getLogger(__name__)

async def startup_event():
    logger.info("Starting up WMS application...")
    # Create tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    # Start RFID listener
    await rfid_listener.start()
    
    # Load existing readers from DB and start listeners
    try:
        from app.core.database import AsyncSessionLocal
        from app.models.rfid import RFIDReader
        from app.services.rfid_listener import ReaderConfig
        async with AsyncSessionLocal() as db:
            result = await db.execute(select(RFIDReader).where(RFIDReader.is_active == True))
            readers = result.scalars().all()
            for reader in readers:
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
                    logger.info(f"Loaded reader: {reader.name}")
                except Exception as e:
                    logger.warning(f"Could not start reader {reader.name}: {e}")
    except Exception as e:
        logger.warning(f"Could not load readers: {e}")
    
    # Create default admin user if not exists
    await create_default_admin()
    logger.info("WMS application started successfully")

async def shutdown_event():
    logger.info("Shutting down WMS application...")
    await rfid_listener.stop()
    await engine.dispose()

async def create_default_admin():
    from app.core.database import AsyncSessionLocal
    from app.models.user import User, UserRole
    from app.core.security import get_password_hash
    try:
        async with AsyncSessionLocal() as db:
            result = await db.execute(select(User).where(User.username == "admin"))
            if not result.scalar_one_or_none():
                admin = User(
                    username="admin",
                    email="admin@hisense-wms.com",
                    full_name="مدیر سیستم",
                    role=UserRole.ADMINISTRATOR,
                    hashed_password=get_password_hash("Admin@1234"),
                    is_superuser=True,
                    is_active=True,
                )
                db.add(admin)
                await db.commit()
                logger.info("Default admin user created: admin / Admin@1234")
    except Exception as e:
        logger.warning(f"Could not create admin: {e}")
