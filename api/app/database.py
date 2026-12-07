import os
from functools import lru_cache

from sqlalchemy import URL, Engine, create_engine


@lru_cache(maxsize=1)
def get_engine() -> Engine:
    database_url = URL.create(
        drivername="postgresql+psycopg",
        username=os.environ["POSTGRES_USER"],
        password=os.environ["POSTGRES_PASSWORD"],
        host=os.getenv("POSTGRES_HOST", "127.0.0.1"),
        port=int(os.getenv("POSTGRES_PORT", "5432")),
        database=os.environ["POSTGRES_DB"],
    )
    return create_engine(database_url, pool_pre_ping=True)
