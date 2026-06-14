# DianSas

Monorepo for the Emite electronic-invoicing app: a Rust/Axum API + Postgres backend (with a
small Node "signer" service for DIAN XML signing) and a Vite/React/TypeScript frontend.

```
.
├── backend/    # Rust API, signer service, Postgres (docker-compose)
└── frontend/   # React + Vite SPA
```

## Prerequisites

- [Docker](https://www.docker.com/) and Docker Compose (to run the backend stack)
- [Node.js](https://nodejs.org/) 20+ and npm (to run the frontend)
- (Optional) Rust toolchain, if you want to run the API outside Docker

## Backend setup

```bash
cd backend
cp .env.example .env
```

Edit `.env` and fill in the values you need. At minimum set `JWT_SECRET` to a real secret.
The defaults are configured for `FACTURACION_BACKEND=factus`; the Factus/DIAN credentials can
be left blank for local development unless you're testing real invoice emission.

Start everything (Postgres, signer, and API):

```bash
docker-compose up
```

This brings up:

- **Postgres** on `localhost:5432` (db/user/password: `emite`)
- **Signer** on `localhost:3001`
- **API** on `localhost:8080`

Database migrations run automatically when the API starts — no manual migration step needed.

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The frontend starts at `http://localhost:5173`.

## Connecting frontend and backend

The frontend reads the API URL from `VITE_API_URL` (see `frontend/src/shared/lib/api.ts`),
which defaults to `http://localhost:8080` — matching the backend's default port. With both
services running using their default configs, no extra setup is required.

## Quick reference

| Task                  | Command            | Location    |
|-----------------------|---------------------|-------------|
| Start backend stack   | `docker-compose up` | `backend/`  |
| Start frontend (dev)  | `npm run dev`       | `frontend/` |
| Build frontend        | `npm run build`     | `frontend/` |
| Preview frontend build| `npm run preview`   | `frontend/` |
| Lint frontend         | `npm run lint`      | `frontend/` |
