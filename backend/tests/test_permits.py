import pytest

@pytest.mark.asyncio
async def test_list_inbound_permits(client, auth_headers):
    response = await client.get("/api/v1/permits/inbound/", headers=auth_headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_list_outbound_permits(client, auth_headers):
    response = await client.get("/api/v1/permits/outbound/", headers=auth_headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_dashboard(client, auth_headers):
    response = await client.get("/api/v1/dashboard/", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "inventory" in data
    assert "readers" in data
    assert "alerts" in data
