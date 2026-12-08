from typing import Annotated, Literal

from fastapi import FastAPI, HTTPException, Path, Query
from pydantic import BaseModel
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.database import get_engine
from app.models import Resource
from app.schemas import ResourcePage, ResourceResponse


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
def get_resource(resource_id: Annotated[int, Path(alias="id", ge=1)]) -> ResourceResponse:
    """Exibe os metadados de um recurso do catálogo"""
    
    with Session(get_engine()) as session:
        resource = session.get(Resource, resource_id)
        if resource is None:
            raise HTTPException(status_code=404, detail="Recurso não encontrado.")
        return ResourceResponse.model_validate(resource)
