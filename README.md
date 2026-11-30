# frontend-practice-02

### Web Development course — practical assignment 03

React + Vite task tracker with GitHub Actions deployment to GitHub Pages (assignment 02),
extended in practice 03: data moved from browser localStorage to a FastAPI + SQLite
backend; the frontend talks to the API, and the app is reachable from a phone
via a private HTTPS address (Tailscale Serve).

## Branches
- `main` — practice 02, static app published on GitHub Pages
- `practice-03` — this branch; adds the FastAPI + SQLite backend

## Run locally

### 1. Backend (terminal A), in `backend/`
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn main:app --reload --port 8000

Check: http://127.0.0.1:8000/docs (Swagger UI)

### 2. Frontend (terminal B), in `app/`
npm ci
npm run dev

Check: http://127.0.0.1:5173

## API
| Method | Path | Action |
|---|---|---|
| GET | /api/items | list all tasks |
| GET | /api/items/{id} | get one task |
| POST | /api/items | create a task (201) |
| PATCH | /api/items/{id} | partial update (200) |
| DELETE | /api/items/{id} | delete (204) |

Responses: 404 for a non-existent id, 422 for validation errors.
Data is stored in `backend/items.sqlite3` (created automatically, not committed to Git).

## Access from a phone (Tailscale Serve)
1. Install and sign in to Tailscale on the computer and the phone (same tailnet).
2. Keep backend (:8000) and frontend (:5173) running.
3. Run: `tailscale serve --bg 5173`
4. Open the printed `https://<your-mac>.ts.net/` address on the phone.
