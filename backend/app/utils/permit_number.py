from datetime import datetime
import uuid

def generate_inbound_number() -> str:
    return f"IN-{datetime.utcnow().strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"

def generate_outbound_number() -> str:
    return f"OUT-{datetime.utcnow().strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"

def generate_epc_serial(prefix: str = "SN") -> str:
    return f"{prefix}{datetime.utcnow().strftime('%Y%m%d%H%M%S')}{str(uuid.uuid4())[:4].upper()}"
