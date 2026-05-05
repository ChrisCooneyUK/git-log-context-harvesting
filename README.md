# GameNight

![status](https://img.shields.io/badge/status-alpha-yellow)
![ci](https://img.shields.io/badge/ci-passing-brightgreen)

A small service for tracking the games we play together.

## Layout

- `src/routes/`        — express routers, one file per resource
- `src/useCases/`      — orchestration: validation + repo writes + events
- `src/services/`      — wrappers around stores (only some resources have one)
- `src/middleware/`    — express middleware
- `src/lib/`           — pure helpers
- `src/listeners/`     — event handlers
- `data/`              — json-backed seed/state, one file per resource

Stores are deliberately heterogeneous: some are classes (`PlayerStore`),
some are object literals (`SessionRepository`), some are plain functions
(`userStore`, `tournamentStore`). New code should follow the existing
shape of the resource it's near, not normalise across them.

## Running

```
npm install
npm run dev
```

## Build

```
npm run build
npm start
```

## Docker

```
docker compose up --build
```

## Endpoints

- GET /games
- GET /games/:id
- POST /games (`{ name, genre? }`)
- PUT /games/:id
- DELETE /games/:id (admin)
- GET /games/top-rated
- GET /games/by-genre/:genre
- GET /games/by-tag/:tagId
- GET /games/:id/sessions
- GET /players (supports `?page=&pageSize=`)
- GET /players/:id
- POST /players
- DELETE /players/:id
- POST /players/import (csv body, header `name,email?`)

## Sessions


- GET /sessions (`?gameId=`)
- GET /sessions/active
- GET /sessions/:id (includes `durationMinutes`)
- POST /sessions (idempotent via `Idempotency-Key`)
- DELETE /sessions/:id (auth)
- PATCH /sessions/:id/end
- GET /games/:id/sessions

## Ratings

- GET /games/:gameId/ratings
- POST /games/:gameId/ratings

## Tags

- GET /tags
- POST /tags (color must be one of red/blue/green/yellow/purple/orange/pink)
- DELETE /tags/:id
- POST /games/:id/tags/:tagId
- DELETE /games/:id/tags/:tagId
- GET /games/:id/tags
- GET /games/by-tag/:tagId

## Auth

```
POST /auth/signup    { username, password }
POST /auth/login     { username, password } -> { token, expiresIn }
GET  /me             (Bearer token)
GET  /me/sessions    (Bearer token)
```

Use `Authorization: Bearer <token>` for protected routes. `DELETE /games/:id`
and `DELETE /tags/:id` require admin.

## Tournaments (experimental)

- GET /tournaments
- GET /tournaments/:id
- POST /tournaments               { name }
- POST /tournaments/:id/sessions/:sessionId

A tournament is a named collection of sessions. Standings, brackets, and
removal of attached sessions are not implemented yet.

