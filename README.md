# GameNight

![status](https://img.shields.io/badge/status-alpha-yellow)

A small service for tracking the games we play together.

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

## Endpoints

- GET /games
- GET /games/:id
- POST /games
- DELETE /games/:id
- GET /players
- GET /players/:id
- POST /players
- DELETE /players/:id

## Sessions


- GET /sessions
- GET /sessions/:id
- POST /sessions
- DELETE /sessions/:id
- PATCH /sessions/:id/end
- GET /games/:id/sessions

## Ratings

- GET /games/:gameId/ratings
- POST /games/:gameId/ratings

## Tags

- GET /tags
- POST /tags (color must be one of red/blue/green/yellow/purple/orange)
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
```

Use `Authorization: Bearer <token>` for protected routes. `DELETE /games/:id`
and `DELETE /tags/:id` require admin.

## Notifications

The service queues notifications when sessions start/end and dispatches them
in the background every 30s. Set `NOTIFICATIONS=off` to disable the loop.

- GET /notifications/queued
- POST /notifications/dispatch

## Recommendations

- GET /recommendations/:playerId

Strategy controlled by env var RECOMMENDER (`avg` | `cf`).

Debug endpoints:

```
GET    /recommendations/_debug/cache
DELETE /recommendations/cache
```

