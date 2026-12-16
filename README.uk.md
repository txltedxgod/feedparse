# feedparse

[English](README.md) · [Українська](README.uk.md)

Читайте стрічки RSS і Atom в одній вкладці. Додайте адресу стрічки й відфільтруйте статті за станом прочитання. Сервер перевіряє підписки кожні 30 хвилин.

## Перша підписка

У корені проєкту запустіть `docker compose up --build` і відкрийте [сторінку читання](http://localhost:8000). Додайте стрічку. Щоб оновити її до наступної перевірки, виконайте `POST /api/feeds/refresh`. Доступні фільтри описано в [документації API](http://localhost:8000/docs).

## Збереження підписок

Compose зберігає базу SQLite у файлі `./data/feedparse.db` на комп’ютері. Якщо оновлюєте старий контейнер, скопіюйте з нього `/app/feedparse.db` до створення нового контейнера. Зробіть резервну копію й не перезаписуйте наявну базу.

## Запуск без Docker

Встановіть залежності командою `pip install -r requirements.txt` і запустіть `uvicorn app:app --reload`. За замовчуванням дані потрапляють у `./feedparse.db`. Щоб скористатися базою Compose, зупиніть контейнер і задайте для `FEEDPARSE_DATABASE_URL` значення `sqlite+aiosqlite:///./data/feedparse.db`.

Для перевірки виконайте `pip install pytest` і `python -m pytest -q`.

[MIT](LICENSE)
