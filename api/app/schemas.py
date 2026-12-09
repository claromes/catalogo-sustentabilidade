from typing import Annotated, Self

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, StringConstraints, field_validator, model_validator


NonEmptyText = Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^[^\x00]+$")]
Age = Annotated[int, Field(strict=True, ge=0, le=2_147_483_647)]


class ResourceInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: NonEmptyText = Field(alias="titulo")
    description: NonEmptyText = Field(alias="descricao")
    topic: NonEmptyText = Field(alias="tema")
    format: NonEmptyText = Field(alias="formato")
    min_age: Age = Field(alias="idade_min")
    max_age: Age = Field(alias="idade_max")
    url: NonEmptyText = Field(alias="link", json_schema_extra={"format": "uri"})
    license: NonEmptyText = Field(alias="licenca")

    @field_validator("url")
    @classmethod
    def validate_url(cls, value: str) -> str:
        HttpUrl(value)
        return value

    @model_validator(mode="after")
    def validate_age_range(self) -> Self:
        if self.max_age < self.min_age:
            raise ValueError("idade_max deve ser maior ou igual a idade_min.")
        return self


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
