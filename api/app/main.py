from typing import Annotated, Literal

from fastapi import FastAPI, HTTPException, Path, Query, Response
from psycopg.errors import UniqueViolation
from pydantic import BaseModel
from sqlalchemy import delete, func, insert, or_, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from sqlalchemy.sql.dml import Insert, Update

from app.database import get_engine
from app.models import Resource
from app.schemas import ResourceInput, ResourcePage, ResourceResponse


ResourceId = Annotated[int, Path(alias="id", ge=1)]


class HealthStatus(BaseModel):
    status: Literal["ok"] = "ok"


app = FastAPI(title="Catálogo de recursos educacionais sobre sustentabilidade")


@app.get("/api/health", tags=["Health"])
async def check_health() -> HealthStatus:

    return HealthStatus()


@app.get("/api/recursos", tags=["Recursos"])
def list_resources(
    page: Annotated[int, Query(alias="pagina", ge=1)] = 1,
    page_size: Annotated[int, Query(alias="por_pagina", ge=1, le=50)] = 5,
    topic: Annotated[str | None, Query(alias="tema", description="Tema exato, como agua.")] = None,
    resource_format: Annotated[str | None, Query(alias="formato", description="Formato exato, como video.")] = None,
    keyword: Annotated[str, Query(alias="q", description="Busca literal no título ou na descrição, sem distinguir maiúsculas de minúsculas.")] = "",
) -> ResourcePage:
    """Combina os filtros informados e lista os recursos ordenados por título e ID"""

    filters = []
    if topic:
        filters.append(Resource.topic == topic)
    if resource_format:
        filters.append(Resource.format == resource_format)
    keyword = keyword.strip()
    if keyword:
        filters.append(or_(
            Resource.title.icontains(keyword, autoescape=True),
            Resource.description.icontains(keyword, autoescape=True),
        ))

    offset = (page - 1) * page_size
    with Session(get_engine()) as session:
        count_query = select(func.count()).select_from(Resource).where(*filters)
        total = session.execute(count_query).scalar_one()
        if offset >= total:
            return ResourcePage(items=[], total=total, page=page, page_size=page_size)

        query = (
            select(Resource)
            .where(*filters)
            .order_by(Resource.title, Resource.id)
            .offset(offset)
            .limit(page_size)
        )
        items = session.scalars(query).all()
        return ResourcePage(items=items, total=total, page=page, page_size=page_size)


@app.get(
    "/api/recursos/{id}",
    tags=["Recursos"],
    responses={404: {"description": "Recurso não encontrado."}},
)
def get_resource(resource_id: ResourceId) -> ResourceResponse:
    """Exibe os metadados de um recurso do catálogo"""

    with Session(get_engine()) as session:
        resource = session.get(Resource, resource_id)
        if resource is None:
            raise HTTPException(status_code=404, detail="Recurso não encontrado.")
        return ResourceResponse.model_validate(resource)


def save_resource(statement: Insert | Update, payload: ResourceInput) -> ResourceResponse:
    try:
        with Session(get_engine()) as session, session.begin():
            resource = session.scalars(
                statement.values(payload.model_dump(mode="json", by_alias=False)).returning(Resource)
            ).one_or_none()
            if resource is None:
                raise HTTPException(status_code=404, detail="Recurso não encontrado.")
            return ResourceResponse.model_validate(resource)
    except IntegrityError as error:
        # The link is the only unique field supplied by the caller.
        if isinstance(error.orig, UniqueViolation):
            raise HTTPException(status_code=409, detail="Já existe um recurso com este link.") from error
        raise


@app.post(
    "/api/recursos",
    tags=["Recursos"],
    status_code=201,
    responses={409: {"description": "Link já cadastrado."}},
)
def create_resource(payload: ResourceInput, response: Response) -> ResourceResponse:
    """Cria um recurso do catálogo"""
    resource = save_resource(insert(Resource), payload)
    response.headers["Location"] = f"/api/recursos/{resource.id}"
    return resource


@app.put(
    "/api/recursos/{id}",
    tags=["Recursos"],
    responses={404: {"description": "Recurso não encontrado."}, 409: {"description": "Link já cadastrado."}},
)
def replace_resource(resource_id: ResourceId, payload: ResourceInput) -> ResourceResponse:
    """Substitui todos os metadados de um recurso existente"""
    return save_resource(update(Resource).where(Resource.id == resource_id), payload)


@app.delete(
    "/api/recursos/{id}",
    tags=["Recursos"],
    status_code=204,
    responses={404: {"description": "Recurso não encontrado."}},
)
def delete_resource(resource_id: ResourceId) -> None:
    """Exclui um recurso do catálogo"""
    with Session(get_engine()) as session, session.begin():
        deleted_id = session.scalar(
            delete(Resource).where(Resource.id == resource_id).returning(Resource.id)
        )
        if deleted_id is None:
            raise HTTPException(status_code=404, detail="Recurso não encontrado.")
