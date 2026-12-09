from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Connection, text

from app import main
from app.database import get_engine
from app.main import app


@pytest.fixture
def client() -> Iterator[TestClient]:
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def resource_store(monkeypatch: pytest.MonkeyPatch) -> Iterator[Connection]:
    with get_engine().connect() as connection:
        # PostgreSQL resolves the temporary table before the development table.
        connection.execute(text(
            "CREATE TEMP TABLE resources (LIKE public.resources INCLUDING ALL) ON COMMIT DROP"
        ))
        monkeypatch.setattr(main, "get_engine", lambda: connection)
        # Endpoint rollbacks stay inside their own savepoints.
        with connection.begin_nested():
            yield connection
