### Web Development course

Practice 2: React + Vite task tracker with GitHub Actions deployment to GitHub Pages 
Practice 3: data moved to a backend (FastAPI + SQLite); the frontend talks to the API instead of localStorage.

## Ветки
- `main` — статичная версия практики 02 (GitHub Pages)
- `practice-03` — версия с backend (практика 03)

## Запуск (локально)

### 1. Backend (терминал A), из папки `backend/`
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn main:app --reload --port 8000

Проверка: http://127.0.0.1:8000/docs

### 2. Frontend (терминал B), из папки `app/`
npm ci
npm run dev

Проверка: http://127.0.0.1:5173

## API
| Метод | Путь | Действие |
|---|---|---|
| GET | /api/items | список задач |
| GET | /api/items/{id} | одна задача |
| POST | /api/items | создать (201) |
| PATCH | /api/items/{id} | изменить частично (200) |
| DELETE | /api/items/{id} | удалить (204) |

Ответы: несуществующий id → 404, ошибка валидации → 422.
Данные хранятся в `backend/items.sqlite3` (создаётся автоматически).