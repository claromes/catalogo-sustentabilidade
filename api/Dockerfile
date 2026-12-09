FROM python:3.12-slim

WORKDIR /api
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY pyproject.toml ./
COPY app ./app
RUN pip install --no-cache-dir ".[test]"
COPY . .
CMD ["sh", "-ec", "alembic upgrade head && python -m app.seed_resources seed/resources.json && exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --reload-dir app"]
