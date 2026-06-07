"""
EPC Gen2 Tag Generation Service
Generates unique EPC codes for UHF RFID tags
"""
import hashlib
import struct
import asyncio
from typing import Optional
from datetime import datetime
import aioredis

from app.core.config import settings


class EPCService:
    """
    Generates EPC (Electronic Product Code) for UHF RFID tags.
    Uses SGTIN-96 format for product identification.
    """
    
    SGTIN_96_HEADER = 0x30  # SGTIN-96 header
    
    async def generate_epc(
        self,
        company_prefix: str = None,
        item_reference: str = "000000",
        serial: Optional[int] = None,
        redis: Optional[aioredis.Redis] = None
    ) -> str:
        """Generate a unique EPC code"""
        if company_prefix is None:
            company_prefix = settings.EPC_COMPANY_PREFIX
        
        # Get next serial number
        if serial is None and redis:
            serial = await redis.incr(f"epc:serial:{company_prefix}")
        elif serial is None:
            serial = int(datetime.utcnow().timestamp() * 1000) % (2**38)
        
        # Build SGTIN-96 EPC
        epc = self._build_sgtin96(company_prefix, item_reference, serial)
        return epc
    
    def _build_sgtin96(self, company_prefix: str, item_ref: str, serial: int) -> str:
        """
        Build SGTIN-96 encoded EPC
        Format: 8-bit header | 3-bit filter | 3-bit partition | company prefix | item ref | serial
        Total: 96 bits = 24 hex chars
        """
        # Simplified SGTIN-96 implementation
        # Header: 0x30 (SGTIN-96)
        # Filter: 0 (all others)
        # Partition: based on company prefix length
        
        # Use a custom encoding: CompanyPrefix + ItemRef + Serial as hex
        prefix_clean = company_prefix.replace(".", "").zfill(7)
        item_clean = item_ref.zfill(5)
        serial_hex = format(serial & 0xFFFFFFFFFF, '010X')  # 40-bit serial
        
        # Build 96-bit EPC
        epc_parts = f"30{prefix_clean}{item_clean}{serial_hex}"
        # Ensure exactly 24 hex chars (96 bits)
        epc = epc_parts[:24].ljust(24, '0').upper()
        return epc
    
    def validate_epc(self, epc: str) -> bool:
        """Validate EPC format"""
        if not epc:
            return False
        epc_clean = epc.replace(" ", "").upper()
        # Basic validation: 24 hex chars for SGTIN-96
        if len(epc_clean) not in [24, 32]:
            return False
        try:
            int(epc_clean, 16)
            return True
        except ValueError:
            return False
    
    def generate_zpl_rfid_command(
        self,
        epc: str,
        label_data: dict,
        printer_config: dict
    ) -> str:
        """
        Generate ZPL commands for Zebra RFID printer
        Includes both visual label content and RFID encoding
        """
        label_width = printer_config.get("label_width_mm", 100)
        label_height = printer_config.get("label_height_mm", 50)
        dpi = printer_config.get("dpi", 203)
        
        # Convert mm to dots
        width_dots = int(label_width * dpi / 25.4)
        height_dots = int(label_height * dpi / 25.4)
        
        zpl = []
        zpl.append("^XA")  # Start label
        zpl.append(f"^PW{width_dots}")  # Label width
        zpl.append(f"^LL{height_dots}")  # Label length
        
        # RFID encoding block
        zpl.append("^RFW,H")  # Write EPC in hex
        zpl.append(f"^FD{epc}^FS")
        
        # Visual elements
        y_pos = 30
        
        if label_data.get("barcode"):
            zpl.append(f"^FO20,{y_pos}^BCN,50,Y,N,N^FD{label_data['barcode']}^FS")
            y_pos += 80
        
        if label_data.get("product_name"):
            zpl.append(f"^FO20,{y_pos}^A0N,20,20^FD{label_data['product_name'][:30]}^FS")
            y_pos += 30
        
        if label_data.get("model"):
            zpl.append(f"^FO20,{y_pos}^A0N,18,18^FDModel: {label_data['model']}^FS")
            y_pos += 25
        
        if label_data.get("serial"):
            zpl.append(f"^FO20,{y_pos}^A0N,16,16^FDS/N: {label_data['serial']}^FS")
            y_pos += 25
        
        if label_data.get("epc"):
            zpl.append(f"^FO20,{y_pos}^A0N,14,14^FDEPC: {epc}^FS")
            y_pos += 20
        
        if label_data.get("permit_number"):
            zpl.append(f"^FO20,{y_pos}^A0N,14,14^FDPermit: {label_data['permit_number']}^FS")
            y_pos += 20
        
        if label_data.get("qr_code"):
            qr_data = label_data.get("qr_data", epc)
            zpl.append(f"^FO{width_dots-120},{30}^BQN,2,4^FDQA,{qr_data}^FS")
        
        zpl.append("^XZ")  # End label
        
        return "\n".join(zpl)


epc_service = EPCService()
