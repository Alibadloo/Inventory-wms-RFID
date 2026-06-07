from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from typing import Set
import asyncio
import json
import aioredis
import logging

from app.core.config import settings

logger = logging.getLogger(__name__)
router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: Set[WebSocket] = set()

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.active_connections.add(ws)

    def disconnect(self, ws: WebSocket):
        self.active_connections.discard(ws)

    async def broadcast(self, message: str):
        dead = set()
        for ws in self.active_connections:
            try:
                await ws.send_text(message)
            except:
                dead.add(ws)
        for ws in dead:
            self.active_connections.discard(ws)

manager = ConnectionManager()

@router.websocket("/rfid")
async def rfid_websocket(websocket: WebSocket):
    await manager.connect(websocket)
    redis = None
    pubsub = None
    try:
        redis = await aioredis.from_url(settings.REDIS_URL)
        pubsub = redis.pubsub()
        await pubsub.subscribe("rfid:events")
        
        async def redis_listener():
            async for message in pubsub.listen():
                if message["type"] == "message":
                    await manager.broadcast(message["data"].decode())
        
        listener_task = asyncio.create_task(redis_listener())
        
        # Keep connection alive
        while True:
            try:
                data = await asyncio.wait_for(websocket.receive_text(), timeout=30)
                if data == "ping":
                    await websocket.send_text("pong")
            except asyncio.TimeoutError:
                await websocket.send_text(json.dumps({"type": "heartbeat"}))
            except WebSocketDisconnect:
                break
        
        listener_task.cancel()
    except WebSocketDisconnect:
        pass
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
    finally:
        manager.disconnect(websocket)
        if pubsub:
            await pubsub.unsubscribe("rfid:events")
        if redis:
            await redis.close()

@router.websocket("/dashboard")
async def dashboard_websocket(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            try:
                await asyncio.wait_for(websocket.receive_text(), timeout=10)
            except asyncio.TimeoutError:
                await websocket.send_text(json.dumps({"type": "ping"}))
            except WebSocketDisconnect:
                break
    finally:
        manager.disconnect(websocket)
