from fastapi.testclient import TestClient
from sqlalchemy import inspect

from app.database import get_engine
from app.models import Resource


def test_health_returns_ok(client: TestClient) -> None:
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_development_database_has_resources_table() -> None:
    with get_engine().connect() as connection:
        assert inspect(connection).has_table(Resource.__tablename__)
