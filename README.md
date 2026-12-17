# feedparse

[English](README.md) · [Українська](README.uk.md)

[![CI](https://github.com/txltedxgod/feedparse/actions/workflows/ci.yml/badge.svg)](https://github.com/txltedxgod/feedparse/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-3DA639.svg)

Read RSS and Atom feeds in one browser tab. Add a feed URL and filter articles by read status. The server checks your subscriptions every 30 minutes.

## Highlights

- **Focused Python codebase** — structured around `.pytest_cache/ (CACHEDIR.TAG, README.md, v)`.
- **Automated verification** — includes local checks and GitHub Actions CI.
- **HTTP API** — exposes `8` documented route(s) including `GET /`.

---

## Architecture

```mermaid
flowchart LR
    CLI[Client / HTTP] --> API[FastAPI / App Entrypoint]
    API --> SVC[Core Logic & Storage]
```

## Project layout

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

## Quick start

```bash
pip install -r requirements.txt
uvicorn app:app --host 0.0.0.0 --port 8000
```

### Docker Compose

```bash
docker compose up --build
```

## API endpoints

- `GET /`
- `GET /health`
- `POST /api/feeds`
- `GET /api/feeds`
- `DELETE /api/feeds/{feed_id}`
- `GET /api/articles`
- `PATCH /api/articles/{article_id}`
- `POST /api/feeds/refresh`

## Testing

```bash
ruff check .
pytest -v tests/
```

## License

[MIT](LICENSE)
