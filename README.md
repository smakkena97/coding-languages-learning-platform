# Coding Languages Learning Platform

Full-stack v1 platform for Python, SQL, JavaScript, and Go learning tracks with:
- lesson/quiz/project progression
- email/password auth
- GitHub OAuth account linking
- template fork bootstrap
- one-click commit + push via GitHub API

## Stack
- Frontend: React + Vite + TypeScript
- Backend: Node.js + Express + TypeScript
- Database: PostgreSQL

## Workspace
- `frontend/`: learner UI (Home, Track, Lesson, Quiz, Workspace, Dashboard, Auth, Settings)
- `backend/`: API server, auth, track progress, GitHub/project endpoints
- `database/migrations/`: schema + seed migrations

## API Endpoints
- `POST /github/connect`
- `POST /github/disconnect`
- `GET /github/status`
- `POST /projects/:id/bootstrap-repo`
- `POST /projects/:id/commit`
- `GET /projects/:id/repo-state`

## Security Notes
- GitHub OAuth access tokens are encrypted at rest (`aes-256-gcm`)
- Token ciphertext is stored server-side only and never returned to the frontend
- Minimal OAuth scope assumption for v1 is `repo`

## Setup
1. Start Postgres:
   - `docker compose up -d`
2. Backend:
   - `cd backend`
   - `cp .env.example .env`
   - fill env values
   - `npm install`
   - `npm run db:migrate`
   - `npm run db:seed`
   - `npm run dev`
3. Frontend:
   - `cd frontend`
   - `npm install`
   - `npm run dev`

## Database Automation
- `npm run db:migrate` applies all SQL files in `database/migrations` once and tracks versions in `schema_migrations`.
- `npm run db:seed` inserts/updates demo lessons and final quizzes for Python, SQL, JavaScript, and Go tracks.

## Deployment (No Home IP Exposure)
- Frontend should be deployed to Netlify from this repo using `netlify.toml`.
- Set `VITE_API_BASE_URL` in Netlify environment variables to your hosted backend URL (required).
- Do not point Netlify to `localhost`; use a managed host for backend/API and PostgreSQL.

Recommended hosted split:
- Netlify: React frontend (`frontend/`)
- Managed backend host (Render/Railway/Fly): Node API (`backend/`)
- Managed PostgreSQL (Neon/Supabase/Render PG)

This keeps traffic on provider infrastructure instead of your home network/IP.

## Tests
Backend tests include:
- unit: commit payload/branch validation
- unit: GitHub API error mapping
- integration: GitHub connect/disconnect lifecycle
- integration: project commit endpoint success path

Run with:
- `cd backend && npm test`
