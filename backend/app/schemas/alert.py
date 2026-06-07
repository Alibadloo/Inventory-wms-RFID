from pydantic import BaseModel
from typing import Optional, Dict, Any
from uuid import UUID
from datetime import datetime
from app.models.alert import AlertType, AlertSeverity

class AlertCreate(BaseModel):
    alert_type: AlertType
    severity: AlertSeverity = AlertSeverity.WARNING
    title: str
    message: Optional[str] = None
    resource_type: Optional[str] = None
    resource_id: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None

class AlertResponse(BaseModel):
    id: UUID
    alert_type: AlertType
    severity: AlertSeverity
    title: str
    message: Optional[str]
    is_read: bool
    is_resolved: bool
    created_at: datetime
    class Config:
        from_attributes = True
