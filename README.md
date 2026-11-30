# frontend-practice-02

### Web Development course — practical assignments

| Practice | Branch | Summary |
|---|---|---|
| **Practice 02** | `main` (this branch) | Task tracker built with React + Vite, published on GitHub Pages |
| **Practice 03** | [`practice-03`](https://github.com/svyatoslavna/frontend-practice-02/tree/practice-03) | Practice 02 + backend (FastAPI + SQLite), access from a phone via Tailscale Serve |

## Practice 02 — `main`

An interactive task tracker built with React + Vite, auto-deployed to GitHub Pages via GitHub Actions.

**Live site:** https://svyatoslavna.github.io/frontend-practice-02/

Data is stored in the browser (localStorage, key `tracker-items`). Features: add, edit,
delete and toggle tasks, search by title, filters by category and status, sorting,
"List" and "Statistics" tabs.

## Practice 03 — branch `practice-03`

The same app with the data moved to a backend: FastAPI + SQLite API (`/api/items`),
frontend talks to the API through relative `/api/...` URLs (Vite dev-server proxy),
and the app is reachable from a phone via a private HTTPS address with Tailscale Serve.

Full run instructions are in the `practice-03` branch README:
https://github.com/svyatoslavna/frontend-practice-02/blob/practice-03/README.md

Quick start:
1. Backend (in `backend/`):
   `python3 -m venv .venv` → `.venv/bin/pip install -r requirements.txt` → `.venv/bin/python -m uvicorn main:app --port 8000`
2. Frontend (in `app/`):
   `npm ci` → `npm run dev`
3. From the phone: Tailscale Serve → `https://<your-mac>.ts.net/`
