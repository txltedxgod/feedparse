# feedparse

[English](README.md) · [Українська](README.uk.md)

[![CI](https://github.com/txltedxgod/feedparse/actions/workflows/ci.yml/badge.svg)](https://github.com/txltedxgod/feedparse/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-3DA639.svg)

Читайте стрічки RSS і Atom в одній вкладці. Додайте адресу стрічки й відфільтруйте статті за станом прочитання. Сервер перевіряє підписки кожні 30 хвилин.

## Ключові особливості

- **Чітка структура на Python** — основні компоненти зосереджені в `.pytest_cache/ (CACHEDIR.TAG, README.md, v)`.
- **Автоматична перевірка** — локальні тести та GitHub Actions CI.
- **HTTP API** — надає `8` маршрутів, зокрема `GET /`.

---

## Архітектура

```mermaid
flowchart LR
    CLI[Клієнт / HTTP] --> API[FastAPI / Точка входу]
    API --> SVC[Основна логіка та сховище]
```

## Структура проєкту

```text
.pytest_cache/ (CACHEDIR.TAG, README.md, v)
.ruff_cache/ (0.17.5, CACHEDIR.TAG)
Dockerfile
app.py
database.py
docker-compose.yml
fetcher.py
models.py
pyproject.toml
requirements.txt
static/ (app.js, index.html, style.css)
tests/ (test_feedparse.py)
```

## Швидкий старт

```bash
pip install -r requirements.txt
uvicorn app:app --host 0.0.0.0 --port 8000
```

### Docker Compose

```bash
docker compose up --build
```

## Ендпоїнти API

- `GET /`
- `GET /health`
- `POST /api/feeds`
- `GET /api/feeds`
- `DELETE /api/feeds/{feed_id}`
- `GET /api/articles`
- `PATCH /api/articles/{article_id}`
- `POST /api/feeds/refresh`

## Тестування

```bash
ruff check .
pytest -v tests/
```

## Ліцензія

[MIT](LICENSE)
