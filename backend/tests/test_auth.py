import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_login_success(client, admin_user):
    response = await client.post("/api/v1/auth/login", data={
        "username": "testadmin",
        "password": "Test@1234",
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["user"]["username"] == "testadmin"

@pytest.mark.asyncio
async def test_login_wrong_password(client, admin_user):
    response = await client.post("/api/v1/auth/login", data={
        "username": "testadmin",
        "password": "WrongPassword",
    })
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_login_unknown_user(client):
    response = await client.post("/api/v1/auth/login", data={
        "username": "nobody",
        "password": "pass",
    })
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_health_check(client):
    response = await client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

@pytest.mark.asyncio
async def test_get_me(client, auth_headers):
    response = await client.get("/api/v1/users/me", headers=auth_headers)
    assert response.status_code == 200
    assert response.json()["username"] == "testadmin"

@pytest.mark.asyncio
async def test_unauthorized_without_token(client):
    response = await client.get("/api/v1/users/me")
    assert response.status_code == 401
