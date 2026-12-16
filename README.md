# feedparse

[English](README.md) · [Українська](README.uk.md)

Read RSS and Atom feeds in one browser tab. Add a feed URL and filter articles by read status. The server checks your subscriptions every 30 minutes.

## Read your first feed

Run `docker compose up --build` from the repository root and open [the reader](http://localhost:8000). Add a feed, then use `POST /api/feeds/refresh` to request an update between scheduled checks. The [API explorer](http://localhost:8000/docs) lists the available filters.

## Keep your subscriptions

Compose stores SQLite data in `./data/feedparse.db` on the host. If upgrading an older container, copy `/app/feedparse.db` out of it before recreating it. Keep a backup and do not overwrite an existing database.

## Run without Docker

Install `pip install -r requirements.txt`, then start `uvicorn app:app --reload`. By default this uses `./feedparse.db`. Set `FEEDPARSE_DATABASE_URL` to `sqlite+aiosqlite:///./data/feedparse.db` to reuse the Compose database after stopping the container.

Run `pip install pytest` and `python -m pytest -q` to check the reader.

[MIT](LICENSE)
