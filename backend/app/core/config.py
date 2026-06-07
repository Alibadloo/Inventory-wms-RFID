from pydantic_settings import BaseSettings
from typing import List, Optional
import secrets


class Settings(BaseSettings):
    PROJECT_NAME: str = "Hisense WMS - RFID Warehouse Management System"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Security
    SECRET_KEY: str = secrets.token_urlsafe(32)
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 8  # 8 hours
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    ALGORITHM: str = "HS256"
    
    # Database
    DATABASE_URL: str = "postgresql+asyncpg://wms_user:wms_password@postgres:5432/wms_db"
    DATABASE_POOL_SIZE: int = 20
    DATABASE_MAX_OVERFLOW: int = 40
    
    # Redis
    REDIS_URL: str = "redis://redis:6379/0"
    
    # RabbitMQ
    RABBITMQ_URL: str = "amqp://wms_user:wms_password@rabbitmq:5672/"
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:80"]
    
    # IP Filter
    ENABLE_IP_FILTER: bool = False
    
    # License
    LICENSE_SERVER_URL: str = "https://license.hisense-wms.com"
    
    # RFID
    RFID_DEDUP_DEFAULT_SECONDS: int = 5
    RFID_RSSI_DEFAULT_MIN: int = -80
    RFID_RSSI_DEFAULT_MAX: int = 0
    
    # EPC
    EPC_COMPANY_PREFIX: str = "0614141"  # Hisense GS1 prefix
    
    # Zebra Printer
    ZEBRA_DEFAULT_PORT: int = 9100
    
    # File Upload
    MAX_UPLOAD_SIZE_MB: int = 50
    UPLOAD_DIR: str = "/tmp/wms_uploads"
    
    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
