"""
Dynamic RFID UHF Listener Service
Supports UDP and TCP protocols
Manages multiple readers simultaneously without restart
"""
import asyncio
import json
import logging
import struct
from typing import Dict, Set, Optional, Callable
from datetime import datetime, timedelta
import aioredis

from app.core.config import settings

logger = logging.getLogger(__name__)


class ReaderConfig:
    def __init__(self, reader_id: str, ip: str, port: int, protocol: str,
                 rssi_min: float, rssi_max: float, dedup_seconds: int):
        self.reader_id = reader_id
        self.ip = ip
        self.port = port
        self.protocol = protocol
        self.rssi_min = rssi_min
        self.rssi_max = rssi_max
        self.dedup_seconds = dedup_seconds


class RFIDListenerService:
    """
    Dynamic multi-reader RFID listener.
    Handles UDP and TCP connections without restart when adding/removing readers.
    """
    
    def __init__(self):
        self.readers: Dict[str, ReaderConfig] = {}
        self.servers: Dict[str, asyncio.Server] = {}
        self.udp_transports: Dict[str, asyncio.DatagramTransport] = {}
        self.event_callbacks: list = []
        self.redis: Optional[aioredis.Redis] = None
        self._running = False
    
    async def start(self):
        self._running = True
        self.redis = await aioredis.from_url(settings.REDIS_URL)
        logger.info("RFID Listener Service started")
    
    async def stop(self):
        self._running = False
        for server in self.servers.values():
            server.close()
        for transport in self.udp_transports.values():
            transport.close()
        if self.redis:
            await self.redis.close()
        logger.info("RFID Listener Service stopped")
    
    async def add_reader(self, config: ReaderConfig):
        """Add a new reader dynamically without service restart"""
        self.readers[config.reader_id] = config
        
        if config.protocol == "tcp":
            await self._start_tcp_listener(config)
        else:
            await self._start_udp_listener(config)
        
        logger.info(f"Reader {config.reader_id} ({config.ip}:{config.port}) added via {config.protocol}")
    
    async def remove_reader(self, reader_id: str):
        """Remove a reader dynamically"""
        if reader_id in self.servers:
            self.servers[reader_id].close()
            del self.servers[reader_id]
        if reader_id in self.udp_transports:
            self.udp_transports[reader_id].close()
            del self.udp_transports[reader_id]
        if reader_id in self.readers:
            del self.readers[reader_id]
        logger.info(f"Reader {reader_id} removed")
    
    async def _start_tcp_listener(self, config: ReaderConfig):
        """Start TCP server for a reader"""
        handler = self._create_tcp_handler(config)
        server = await asyncio.start_server(
            handler, '0.0.0.0', config.port, reuse_port=True
        )
        self.servers[config.reader_id] = server
        asyncio.create_task(server.serve_forever())
    
    async def _start_udp_listener(self, config: ReaderConfig):
        """Start UDP listener for a reader"""
        loop = asyncio.get_event_loop()
        
        class UDPProtocol(asyncio.DatagramProtocol):
            def __init__(self, service, reader_config):
                self.service = service
                self.config = reader_config
            
            def datagram_received(self, data, addr):
                asyncio.create_task(
                    self.service._process_raw_data(data, self.config, addr[0])
                )
            
            def error_received(self, exc):
                logger.error(f"UDP error for reader {self.config.reader_id}: {exc}")
        
        transport, _ = await loop.create_datagram_endpoint(
            lambda: UDPProtocol(self, config),
            local_addr=('0.0.0.0', config.port)
        )
        self.udp_transports[config.reader_id] = transport
    
    def _create_tcp_handler(self, config: ReaderConfig):
        """Create TCP connection handler for a reader"""
        async def handler(reader: asyncio.StreamReader, writer: asyncio.StreamWriter):
            addr = writer.get_extra_info('peername')
            logger.info(f"TCP connection from {addr} for reader {config.reader_id}")
            
            try:
                while True:
                    data = await reader.read(4096)
                    if not data:
                        break
                    await self._process_raw_data(data, config, addr[0])
            except asyncio.CancelledError:
                pass
            except Exception as e:
                logger.error(f"TCP handler error: {e}")
            finally:
                writer.close()
        
        return handler
    
    async def _process_raw_data(self, data: bytes, config: ReaderConfig, source_ip: str):
        """Process raw data from RFID reader"""
        try:
            # Parse based on common UHF reader protocols
            reads = self._parse_reader_data(data, config)
            
            for read in reads:
                await self._handle_read_event(read, config)
        except Exception as e:
            logger.error(f"Error processing RFID data: {e}")
    
    def _parse_reader_data(self, data: bytes, config: ReaderConfig) -> list:
        """Parse raw reader data - supports common UHF formats"""
        reads = []
        
        try:
            # Try JSON format first (modern readers)
            text = data.decode('utf-8', errors='ignore').strip()
            if text.startswith('{') or text.startswith('['):
                parsed = json.loads(text)
                if isinstance(parsed, list):
                    reads = parsed
                else:
                    reads = [parsed]
                return reads
        except (json.JSONDecodeError, UnicodeDecodeError):
            pass
        
        # Try binary format (hex EPC)
        if len(data) >= 12:
            reads.append({
                "epc": data.hex().upper(),
                "rssi": -65,
                "antenna": 1,
                "timestamp": datetime.utcnow().isoformat()
            })
        
        return reads
    
    async def _handle_read_event(self, read: dict, config: ReaderConfig):
        """Handle a single RFID read event with dedup and RSSI filtering"""
        epc = read.get("epc", "").strip().upper()
        if not epc:
            return
        
        rssi = float(read.get("rssi", -70))
        antenna = int(read.get("antenna", 1))
        
        # RSSI filter
        if rssi < config.rssi_min or rssi > config.rssi_max:
            return
        
        # Deduplication check
        dedup_key = f"rfid:dedup:{config.reader_id}:{epc}"
        if self.redis:
            existing = await self.redis.get(dedup_key)
            if existing:
                return  # Duplicate within time window
            await self.redis.setex(dedup_key, config.dedup_seconds, "1")
        
        # Build event
        event = {
            "epc": epc,
            "reader_id": config.reader_id,
            "antenna": antenna,
            "rssi": rssi,
            "timestamp": read.get("timestamp", datetime.utcnow().isoformat()),
        }
        
        # Publish to Redis for WebSocket broadcasting
        if self.redis:
            await self.redis.publish("rfid:events", json.dumps(event))
        
        # Call registered callbacks
        for callback in self.event_callbacks:
            try:
                await callback(event)
            except Exception as e:
                logger.error(f"Callback error: {e}")
    
    def register_callback(self, callback: Callable):
        """Register a callback for RFID read events"""
        self.event_callbacks.append(callback)
    
    def unregister_callback(self, callback: Callable):
        if callback in self.event_callbacks:
            self.event_callbacks.remove(callback)


rfid_listener = RFIDListenerService()
