# GymTracker frontend

Web app for logging strength training and following progress on the big
lifts. It is the client for
[gymtracker-backend](https://github.com/Pavaea/gymtracker-backend), a Spring
Boot REST API.

Live: https://pavaea.github.io/gymtracker-frontend/. Click "Try the demo" on
the login page to look around with six weeks of sample training, or create an
account. The API runs on Render's free plan and sleeps when idle, so the first
request can take one to two minutes.

<p align="center">
  <img src="docs/screenshots/workout.png" width="260" alt="Logging sets with the rest timer running">
  <img src="docs/screenshots/plates.png" width="260" alt="Plate calculator">
  <img src="docs/screenshots/progress-phone.png" width="260" alt="Progress page on a phone">
</p>

<p align="center">
  <img src="docs/screenshots/progress-desktop.png" alt="Progress page on desktop">
</p>

## Features

- Log a workout: add exercises from the library, enter weight, reps and RIR,
  and check off each set. The previous session's numbers prefill the rows.
- Mark warm-up sets. They are left out of volume and stats.
- Rest timer that starts when a set is checked off. The rest time is set per
  exercise and saved to the account. Between logged sets the actual rest is
  shown.
- PR badge on sets that beat the best estimated 1RM for that exercise.
- Progress: estimated 1RM over time, weekly volume, sets per muscle group and
  a table of personal records.
- History of finished workouts with full set details.
- Plate calculator for a target weight and bar.
- Phone layout with a bottom tab bar, desktop layout with a sidebar.
- Demo mode: "Try the demo" creates a private throwaway account with six weeks
  of training (`POST /demo`), so visitors don't share or overwrite each
  other's data. The backend allows 5 demo accounts at a time and 2 per IP per
  hour, and deletes each one after 2 hours.

## Stack

React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui components, React
Router and Recharts. Authentication is a JWT from the backend, kept in
localStorage and sent as a Bearer token.

The look is defined in [DESIGN.md](DESIGN.md): dark theme, one gold accent,
Geist and Geist Mono, spacing, components and chart rules. New screens follow
it.

## Structure

```
src/
  pages/        one component per route (workout, history, progress, ...)
  components/   exercise card, rest timer, charts, nav, ui/ primitives
  lib/          API client, auth, formatting, plate and rest-time helpers
```

All API calls go through `src/lib/api.ts`, which adds the token and sends the
user back to the login page when the token is rejected.

## Architecture

```mermaid
flowchart LR
  user([Browser]) --> spa["React SPA<br/>GitHub Pages"]
  spa -- "REST, JWT as Bearer token" --> api["Spring Boot API<br/>Render"]
  api -- "JPA" --> db[("PostgreSQL<br/>Neon")]
  flyway["Flyway migrations<br/>at startup"] -.-> db
```

The API is stateless. `/login` returns a signed JWT, every request sends it
back, and the server checks the signature instead of keeping a session.

Logging a set and flagging a PR:

```mermaid
sequenceDiagram
  participant UI as React SPA
  participant C as WorkoutSessionController
  participant WS as WorkoutSessionService
  participant St as StatsService
  participant DB as PostgreSQL

  UI->>C: POST /api/sessions/{id}/exercises/{peId}/sets
  C->>WS: addSet(weight, reps, rir, warmup)
  WS->>DB: save set
  WS-->>C: session
  C->>St: getPersonalRecordSetIds(user)
  St->>DB: load sessions, oldest first
  Note over St: skip warm-up sets<br/>e1RM = weight × (1 + (reps + RIR) / 30)<br/>a single rep to failure counts as its weight<br/>no estimate above 10 effective reps<br/>PR if it beats every earlier set of the exercise<br/>never in the first session with that exercise
  St-->>C: PR set ids
  C-->>UI: 201, session with personalRecord per set
```

## Run it

### Everything with Docker

The backend repo has a `docker-compose.yml` that starts Postgres, the API and
this frontend:

```bash
git clone https://github.com/Pavaea/gymtracker-backend.git
cd gymtracker-backend
docker compose up --build
```

Open http://localhost:5173 and log in as `demo` / `demo1234` (six weeks of
sample training), or create an account. See the
[backend README](https://github.com/Pavaea/gymtracker-backend#readme) for
details.

### Frontend only

Needs Node 22 and a running backend on http://localhost:8080 (the value in
`.env.development`).

```bash
npm install
npm run dev
```

The app opens at http://localhost:5173/gymtracker-frontend/.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type check and production build into `dist/` |
| `npm run lint` | ESLint |
| `npm test` | Vitest (`npm test -- --run` runs once) |
| `npm run preview` | Serve the production build |

`VITE_API_BASE_URL` must be set when building for production, because Vite
puts it into the bundle.

## Deployment

- **GitHub Pages:** `.github/workflows/deploy.yml` builds every push to `main`
  against the Render API and publishes it. `404.html` is a copy of
  `index.html` so links into the app work after a reload.
- **Docker:** the `Dockerfile` builds the app with Node and serves it with
  nginx at `/`. `VITE_API_BASE_URL` is a build argument (default
  `http://localhost:8080`).

## Known limitations

- Sets that are not checked off yet live only in the browser until they are
  saved.
- Units are kg only.
