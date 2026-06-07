from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth, users, warehouses, products, inventory,
    rfid_readers, rfid_tags, rfid_events,
    inbound_permits, outbound_permits,
    printers, alerts, reports, dashboard,
    customs_files, license, websocket
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(warehouses.router, prefix="/warehouses", tags=["Warehouses"])
api_router.include_router(products.router, prefix="/products", tags=["Products"])
api_router.include_router(inventory.router, prefix="/inventory", tags=["Inventory"])
api_router.include_router(rfid_readers.router, prefix="/rfid/readers", tags=["RFID Readers"])
api_router.include_router(rfid_tags.router, prefix="/rfid/tags", tags=["RFID Tags"])
api_router.include_router(rfid_events.router, prefix="/rfid/events", tags=["RFID Events"])
api_router.include_router(inbound_permits.router, prefix="/permits/inbound", tags=["Inbound Permits"])
api_router.include_router(outbound_permits.router, prefix="/permits/outbound", tags=["Outbound Permits"])
api_router.include_router(printers.router, prefix="/printers", tags=["Printers"])
api_router.include_router(alerts.router, prefix="/alerts", tags=["Alerts"])
api_router.include_router(reports.router, prefix="/reports", tags=["Reports"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
api_router.include_router(customs_files.router, prefix="/customs", tags=["Customs Files"])
api_router.include_router(license.router, prefix="/license", tags=["License"])
api_router.include_router(websocket.router, prefix="/ws", tags=["WebSocket"])
