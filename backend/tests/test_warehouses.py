import pytest

@pytest.mark.asyncio
async def test_create_warehouse(client, auth_headers):
    response = await client.post("/api/v1/warehouses/", json={
        "name": "انبار مرکزی",
        "code": "WH-001",
        "location": "تهران",
    }, headers=auth_headers)
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "انبار مرکزی"
    assert data["code"] == "WH-001"

@pytest.mark.asyncio
async def test_list_warehouses(client, auth_headers):
    response = await client.get("/api/v1/warehouses/", headers=auth_headers)
    assert response.status_code == 200
    assert isinstance(response.json(), list)

@pytest.mark.asyncio
async def test_create_warehouse_duplicate_code(client, auth_headers):
    await client.post("/api/v1/warehouses/", json={
        "name": "انبار اول", "code": "DUP-001",
    }, headers=auth_headers)
    response = await client.post("/api/v1/warehouses/", json={
        "name": "انبار دوم", "code": "DUP-001",
    }, headers=auth_headers)
    assert response.status_code in [400, 500]
