from typing import Annotated, Literal

from fastapi import FastAPI, Query
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_engine
from app.models import Resource
from app.schemas import ResourcePage


class HealthStatus(BaseModel):
    status: Literal["ok"] = "ok"


app = FastAPI(title="Catálogo de recursos educacionais sobre sustentabilidade")


@app.get("/api/saude", tags=["Saúde"])
async def check_health() -> HealthStatus:

    return HealthStatus()


@app.get("/api/recursos", tags=["Recursos"])
def list_resources(
    page: Annotated[int, Query(alias="pagina", ge=1)] = 1,
    page_size: Annotated[int, Query(alias="por_pagina", ge=1, le=50)] = 5,
) -> ResourcePage:
    """Lista recursos ordenados por título e ID."""
    offset = (page - 1) * page_size
    with Session(get_engine()) as session:
        total = session.execute(select(func.count()).select_from(Resource)).scalar_one()
        if offset >= total:
            return ResourcePage(items=[], total=total, page=page, page_size=page_size)

        query = select(Resource).order_by(Resource.title, Resource.id).offset(offset).limit(page_size)
        items = session.scalars(query).all()
        return ResourcePage(items=items, total=total, page=page, page_size=page_size)
