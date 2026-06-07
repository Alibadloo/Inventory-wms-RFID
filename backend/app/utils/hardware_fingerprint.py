import hashlib
import platform
import uuid
import socket

def get_hardware_fingerprint() -> str:
    """Generate a hardware fingerprint based on CPU, board, and MAC address."""
    components = []
    
    # Machine node (hostname-based)
    components.append(platform.node())
    
    # Platform machine
    components.append(platform.machine())
    
    # Platform processor
    components.append(platform.processor())
    
    # MAC address
    try:
        mac = ':'.join(['{:02x}'.format((uuid.getnode() >> elements) & 0xff)
                        for elements in range(0, 2*6, 2)][::-1])
        components.append(mac)
    except Exception:
        pass
    
    # Hostname
    try:
        components.append(socket.gethostname())
    except Exception:
        pass
    
    fingerprint_raw = '|'.join(components)
    return hashlib.sha256(fingerprint_raw.encode()).hexdigest()

def get_fingerprint_info() -> dict:
    return {
        "hostname": platform.node(),
        "machine": platform.machine(),
        "processor": platform.processor(),
        "system": platform.system(),
        "fingerprint": get_hardware_fingerprint(),
    }
