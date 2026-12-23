from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_connectors_are_unconfigured():
    response = client.get("/api/v1/connectors")
    assert response.status_code == 200
    assert len(response.json()["connectors"]) == 3
