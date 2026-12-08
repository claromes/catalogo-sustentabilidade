import argparse
import json
from pathlib import Path

from sqlalchemy.dialects.postgresql import insert

from app.database import get_engine
from app.models import Resource


def import_resources(source: Path) -> int:
    records = json.loads(source.read_text(encoding="utf-8"))
    if not records:
        return 0

    statement = (
        insert(Resource)
        .values(records)
        .on_conflict_do_nothing(index_elements=[Resource.url])
        .returning(Resource.id)
    )
    with get_engine().begin() as connection:
        return len(connection.scalars(statement).all())


def main() -> None:
    parser = argparse.ArgumentParser(description="Import demonstration resources into PostgreSQL.")
    parser.add_argument("source", type=Path, help="Path to the JSON catalog.")
    args = parser.parse_args()
    inserted_count = import_resources(args.source)
    print(f"Inserted {inserted_count} resource(s).")


if __name__ == "__main__":
    main()
