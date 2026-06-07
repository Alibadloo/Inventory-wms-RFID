import socket
import asyncio
import logging
from typing import Optional

logger = logging.getLogger(__name__)

class ZebraPrinterService:
    async def send_zpl(self, ip: str, port: int, zpl: str, timeout: int = 10) -> bool:
        try:
            loop = asyncio.get_event_loop()
            await loop.run_in_executor(None, self._send_tcp, ip, port, zpl, timeout)
            return True
        except Exception as e:
            logger.error(f"Print error {ip}:{port} - {e}")
            return False

    def _send_tcp(self, ip: str, port: int, zpl: str, timeout: int):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(timeout)
            s.connect((ip, port))
            s.sendall(zpl.encode('utf-8'))

    async def check_status(self, ip: str, port: int) -> bool:
        try:
            loop = asyncio.get_event_loop()
            await asyncio.wait_for(
                loop.run_in_executor(None, self._ping, ip, port), timeout=3
            )
            return True
        except:
            return False

    def _ping(self, ip: str, port: int):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(2)
            s.connect((ip, port))

printer_service = ZebraPrinterService()
