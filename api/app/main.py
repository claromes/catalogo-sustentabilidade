from typing import Literal

from fastapi import FastAPI
from pydantic import BaseModel


class HealthStatus(BaseModel):
    status: Literal["ok"] = "ok"


app = FastAPI(title="Catálogo de recursos educacionais sobre sustentabilidade")


@app.get("/api/saude", tags=["Saúde"])
async def check_health() -> HealthStatus:

    return HealthStatus()
