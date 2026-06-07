from logging.config import fileConfig
from sqlalchemy import engine_from_config, pool
from alembic import context
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.core.database import Base
from app.models.user import User, IPAllowList
from app.models.warehouse import Warehouse, Zone, Location
from app.models.product import Product, ProductCategory
from app.models.rfid import RFIDReader, RFIDAntenna, RFIDTag, RFIDReadEvent
from app.models.permit import InboundPermit, OutboundPermit, PermitItem
from app.models.inventory import InventoryItem, InventoryMovement
from app.models.audit import AuditLog
from app.models.printer import ZebraPrinter, PrintJob
from app.models.alert import Alert
from app.models.license import License
from app.models.custom_file import CustomFileMapping

config = context.config
if config.config_file_name:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata

def get_url():
    url = os.getenv("DATABASE_URL", "postgresql://wms_user:wms_password@localhost:5432/wms_db")
    return url.replace("+asyncpg", "")

def run_migrations_offline():
    context.configure(url=get_url(), target_metadata=target_metadata, literal_binds=True)
    with context.begin_transaction():
        context.run_migrations()

def run_migrations_online():
    cfg = config.get_section(config.config_ini_section)
    cfg["sqlalchemy.url"] = get_url()
    conn = engine_from_config(cfg, prefix="sqlalchemy.", poolclass=pool.NullPool)
    with conn.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()

if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
