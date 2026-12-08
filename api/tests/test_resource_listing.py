import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Connection, insert

from app.models import Resource


@pytest.fixture
def catalog(resource_store: Connection) -> None:
    resources = [(3, "Zebra"), (9, "Agua"), (7, "Clima"), (4, "Agua"), (5, "Energia"), (1, "Solo")]
    resource_store.execute(insert(Resource), [
        {
            "id": resource_id,
            "title": title,
            "description": "Material de teste.",
            "topic": "agua",
            "format": "texto",
            "min_age": 10,
            "max_age": 14,
            "url": f"https://example.org/resources/{resource_id}",
            "license": "CC BY 4.0",
        }
        for resource_id, title in resources
    ])


@pytest.mark.usefixtures("catalog")
def test_lists_resources_with_default_pagination(client: TestClient) -> None:
    response = client.get("/api/recursos")

    assert response.status_code == 200
    payload = response.json()
    assert payload == {"itens": payload["itens"], "total": 6, "pagina": 1, "por_pagina": 5}
    assert [item["id"] for item in payload["itens"]] == [4, 9, 7, 5, 1]
    assert payload["itens"][0] == {
        "id": 4,
        "titulo": "Agua",
        "descricao": "Material de teste.",
        "tema": "agua",
        "formato": "texto",
        "idade_min": 10,
        "idade_max": 14,
        "link": "https://example.org/resources/4",
        "licenca": "CC BY 4.0",
    }


@pytest.mark.usefixtures("catalog")
def test_returns_consecutive_pages_without_repeating_resources(client: TestClient) -> None:
    first = client.get("/api/recursos", params={"pagina": 1, "por_pagina": 2})
    second = client.get("/api/recursos", params={"pagina": 2, "por_pagina": 2})

    for response, page, ids in [(first, 1, [4, 9]), (second, 2, [7, 5])]:
        assert response.status_code == 200
        payload = response.json()
        assert (payload["pagina"], payload["por_pagina"], payload["total"]) == (page, 2, 6)
        assert [item["id"] for item in payload["itens"]] == ids


@pytest.mark.usefixtures("catalog")
def test_page_after_last_returns_empty_items_and_keeps_total(client: TestClient) -> None:
    response = client.get("/api/recursos", params={"pagina": 4, "por_pagina": 2})

    assert response.status_code == 200
    assert response.json() == {"itens": [], "total": 6, "pagina": 4, "por_pagina": 2}


@pytest.mark.parametrize(("parameter", "value"), [
    ("pagina", 0),
    ("pagina", "abc"),
    ("por_pagina", 0),
    ("por_pagina", 51),
])
def test_rejects_invalid_pagination(client: TestClient, parameter: str, value: int | str) -> None:
    response = client.get("/api/recursos", params={parameter: value})

    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["query", parameter]
