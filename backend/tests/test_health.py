def test_health_returns_ok(client):
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_health_allows_frontend_origin(client):
    response = client.get("/api/health", HTTP_ORIGIN="http://localhost:3000")

    assert response["Access-Control-Allow-Origin"] == "http://localhost:3000"


def test_health_blocks_unknown_origin(client):
    response = client.get("/api/health", HTTP_ORIGIN="http://evil.example")

    assert "Access-Control-Allow-Origin" not in response