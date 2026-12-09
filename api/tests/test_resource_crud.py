from fastapi.testclient import TestClient
from sqlalchemy import Connection


def test_resource_write_lifecycle(client: TestClient, resource_store: Connection) -> None:
    payload = {
        "titulo": "Guia de economia de água",
        "descricao": "Descrição de teste.",
        "tema": "agua",
        "formato": "texto",
        "idade_min": 10,
        "idade_max": 14,
        "link": "https://example.org/guia",
        "licenca": "CC BY 4.0",
    }

    assert client.post("/api/recursos", json={**payload, "idade_max": 9}).status_code == 422
    assert client.post("/api/recursos", json={**payload, "link": "ftp://example.org/guia"}).status_code == 422

    created = client.post("/api/recursos", json=payload)
    assert created.status_code == 201
    resource_id = created.json()["id"]
    location = created.headers["location"]
    assert location == f"/api/recursos/{resource_id}"
    assert client.get(location).json() == {"id": resource_id, **payload}
    assert client.post("/api/recursos", json=payload).status_code == 409

    other = client.post("/api/recursos", json={**payload, "link": "https://example.org/outro"})
    assert other.status_code == 201
    assert client.put(location, json={**payload, "link": other.json()["link"]}).status_code == 409

    updated = {**payload, "titulo": "Guia revisado"}
    assert client.put(location, json=updated).json() == {"id": resource_id, **updated}
    assert client.get(location).json()["titulo"] == "Guia revisado"

    deleted = client.delete(location)
    assert deleted.status_code == 204
    assert deleted.content == b""
    assert client.get(location).status_code == 404
    assert client.put(location, json=updated).status_code == 404
    assert client.delete(location).status_code == 404
