import pytest

@pytest.mark.asyncio
async def test_list_readers_empty(client, auth_headers):
    response = await client.get("/api/v1/rfid/readers/", headers=auth_headers)
    assert response.status_code == 200
    assert isinstance(response.json(), list)

@pytest.mark.asyncio
async def test_list_tags_empty(client, auth_headers):
    response = await client.get("/api/v1/rfid/tags/", headers=auth_headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_list_events_empty(client, auth_headers):
    response = await client.get("/api/v1/rfid/events/", headers=auth_headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_epc_generation():
    from app.services.epc_service import EPCService
    svc = EPCService()
    epc = await svc.generate_epc(serial=1)
    assert len(epc) == 24
    assert svc.validate_epc(epc)

@pytest.mark.asyncio
async def test_zpl_generation():
    from app.services.epc_service import EPCService
    svc = EPCService()
    zpl = svc.generate_zpl_rfid_command(
        epc="30061414100000000000001A",
        label_data={"product_name": "TV 55 inch", "model": "55A7H", "barcode": "123456"},
        printer_config={"label_width_mm": 100, "label_height_mm": 50, "dpi": 203},
    )
    assert "^XA" in zpl
    assert "^XZ" in zpl
    assert "30061414100000000000001A" in zpl
