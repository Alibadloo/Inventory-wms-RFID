from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
import logging
import time

from app.core.config import settings
from app.core.database import engine, Base
from app.api.v1.router import api_router
from app.core.events import startup_event, shutdown_event

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs",
    redoc_url=f"{settings.API_V1_STR}/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request timing middleware
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    return response

# IP filtering middleware
@app.middleware("http")
async def ip_filter_middleware(request: Request, call_next):
    from app.services.security import ip_filter_service
    client_ip = request.client.host
    
    # Skip IP check for login and health endpoints
    if request.url.path in ["/health", f"{settings.API_V1_STR}/auth/login"]:
        return await call_next(request)
    
    # Check if IP filtering is enabled
    if settings.ENABLE_IP_FILTER:
        is_allowed = await ip_filter_service.is_ip_allowed(client_ip)
        if not is_allowed:
            return JSONResponse(
                status_code=403,
                content={"detail": "Access denied: IP not allowed"}
            )
    
    return await call_next(request)

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.on_event("startup")
async def on_startup():
    await startup_event()

@app.on_event("shutdown")
async def on_shutdown():
    await shutdown_event()

@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": settings.VERSION}
