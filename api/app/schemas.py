from pydantic import BaseModel, ConfigDict, Field


class ResourceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str = Field(serialization_alias="titulo")
    description: str = Field(serialization_alias="descricao")
    topic: str = Field(serialization_alias="tema")
    format: str = Field(serialization_alias="formato")
    min_age: int = Field(serialization_alias="idade_min")
    max_age: int = Field(serialization_alias="idade_max")
    url: str = Field(serialization_alias="link")
    license: str = Field(serialization_alias="licenca")


class ResourcePage(BaseModel):
    items: list[ResourceResponse] = Field(serialization_alias="itens")
    total: int
    page: int = Field(serialization_alias="pagina")
    page_size: int = Field(serialization_alias="por_pagina")
