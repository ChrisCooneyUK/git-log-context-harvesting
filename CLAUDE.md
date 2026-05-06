# GameNight

A small Express + TypeScript service for tracking the games we play together. JSON-file backed, single-instance, no external services.

This file is for future Claude Code sessions. It captures decisions, conventions, and intentional inconsistencies that the code alone does not explain. Most rules below are derived from the git history; if a rule disagrees with current code, trust the code and update the doc.

---

## Quick orientation

```
src/routes/        express routers, one per resource (plural noun)
src/useCases/      orchestration: validation + repo writes + events
src/services/      thin wrappers around stores; only some resources have one
src/middleware/    express middleware
src/lib/           pure helpers, no I/O state
src/listeners/     in-process event handlers
src/schemas/       zod schemas (only `player` and `tournament` so far)
data/              json-backed state, one file per resource
```

Entry point: `src/server.ts` boots → calls `createApp()` in `src/app.ts`. Routers mount there. `registerSessionListeners()` runs at module load before `createApp` is defined.

---

## Domain vocabulary (use these exact words)

| Concept             | Word           | Do not use         |
| ------------------- | -------------- | ------------------ |
| A board game        | **game**       | title, board game  |
| A play of one       | **session**    | match, round, play |
| A participant       | **player**     | (see below)        |
| Auth identity       | **user**       | account, member    |
| A label             | **tag**        | category, label    |
| A 1-10 score        | **rating**     | review, vote       |
| A group of sessions | **tournament** | league, series     |

`Player` and `User` are deliberately separate domains. `Player` participates in sessions; `User` logs in. They share an `id` shape but they are not unified. `me.ts` has a TODO that flags the conflation; do not silently fix it.

---

## Resource layers (which exist, which do not)

| Resource    | route | useCase                                      | service              | store                          | zod schema |
| ----------- | ----- | -------------------------------------------- | -------------------- | ------------------------------ | ---------- |
| games       | yes   | createGame, getGameDetail                    | -                    | `gameStore` (fns)              | -          |
| players     | yes   | -                                            | `playerService`      | `PlayerStore` (class)          | yes        |
| sessions    | yes   | startSession, endSession, listActiveSessions | -                    | `SessionRepository` (object)   | -          |
| ratings     | yes   | -                                            | -                    | `lib/ratingsData` (fns)        | -          |
| tags        | yes   | -                                            | -                    | `tagStore` (fns)               | -          |
| users       | yes   | -                                            | `services/auth`      | `userStore` (fns)              | -          |
| tournaments | yes   | -                                            | `tournamentStandings`| `tournamentStore` (fns)        | yes        |
| stats       | yes   | -                                            | -                    | (read-only aggregator)         | -          |

The asymmetry is intentional. See "Intentional inconsistencies" below for the reasons.

---

## Cross-cutting patterns

### useCase result type

```ts
// preferred shape, see src/useCases/*.ts
type Ok<T>  = { ok: true } & T;
type Err    = { ok: false; error: string; status?: number };
```

`endSession` carries `status` so the route can pick 400 vs 404. `startSession` and `createGame` only carry `error` (route always responds 400). When you add a new use case, copy the shape of the nearest sibling.

### Validation

Two patterns coexist:
- **zod**: `src/schemas/*.ts` + `safeParse` inside the route. Used by `POST /players` and `POST /tournaments`.
- **manual**: inline `typeof x !== "string"` checks. Used everywhere else (auth, ratings, tags, sessions, games).

Do not migrate broadly. Add zod when you are already touching a resource; otherwise leave the manual checks.

### Auth

JWT (12h TTL), bcryptjs, secret from `JWT_SECRET`. Two middleware in `src/middleware/auth.ts`:
- `requireAuth`, `requireAdmin` for normal composition
- `requireAdminInline` called from inside the handler, currently used only by `GET /auth/users`. Kept on purpose; do not refactor it away.

Auth is applied per route, not per router. Current rules:
- `DELETE` always requires auth. Admin is required for `DELETE /games/:id` and `DELETE /tags/:id`.
- `POST /sessions`, `POST /games`, `POST /players` are unauthenticated by design (signup wizard uses them). The TODO in `routes/sessions.ts` about auth on POST is open; leave it.
- `POST /ratings` requires auth.

Login throttle: 5 attempts/min/IP, in-memory map with a periodic sweep.

### Errors and responses

Most routes do raw `res.status(N).json({ error: "..." })`. The helpers in `src/lib/respond.ts` (`notFound`, `badRequest`) **only exist for `routes/games.ts`**. Same with the `http-status-codes` package. The original commit was explicit: "respond helpers (only used in games router for now)". Do not propagate either to other routers.

### IDs

Two strategies:
- `lib/id.ts → nextId()` (timestamp-based) is **only used by `games`**. There is a `NOTE` at the top of the file that says exactly this.
- Length-based or `Math.max(...ids) + 1` is used by every other resource.

Do not unify. Tags use the max-based variant specifically because we hit a collision after a delete (`tags: avoid id collision after delete`).

`lib/parseId.ts` is the safer route-param parser. Migration is partial: `players` and `tournaments.GET /:id` use it; `sessions`, `tags`, `ratings`, `games` still call `parseInt` directly. The CHANGELOG tracks this. Apply `parseId` when you are already changing a route, not as a sweep.

### Pagination

`GET /players` accepts `?page=&pageSize=` via `lib/paginate.ts`. Every other list route returns everything. Do not generalize without a reason.

### Idempotency

`Idempotency-Key` is honoured **only on `POST /sessions`** (`middleware/idempotency.ts`). In-memory map, 1h TTL, lazy sweep. Single-instance only; the file comments that we would need redis to scale out.

### Events

`lib/events.ts` is a tiny in-process bus. Two events emitted today: `session.started`, `session.ended`. Listeners live in `src/listeners/`. Use the bus for side effects you would otherwise inline in a use case (logging, future webhooks). Do not reach for an external pub/sub.

### Logging

`src/logger.ts` is console-based. We tried winston and reverted (`logger: revert to console (winston was overkill)`). Do not reintroduce winston or pino without discussing first.

### Request ID

`X-Request-Id` is honoured if the client sends one and echoed on the response. Generated from `crypto.randomUUID()` otherwise. Stored on `req.requestId` (untyped, accessed via `as any`).

### File writes

`gameStore.saveGames` writes via tmp+rename for atomicity. Other stores write directly. Apply the tmp+rename pattern when you are already changing a store's write path; do not sweep.

### Body size

`express.json({ limit: "1mb" })` in `src/app.ts`.

---

## Intentional inconsistencies (do not refactor without asking)

These look like cleanup but are not. The history shows each was considered.

| Inconsistency                                     | Why it stays                                                          |
| ------------------------------------------------- | --------------------------------------------------------------------- |
| Store shape varies (class / object / fns)         | Each was idiomatic when written; normalising is churn for no value    |
| Naming: `Store` vs `Repository`                   | `SessionRepository` has the richest query surface; the others do not  |
| `respond.ts` only in `games.ts`                   | Original commit message scoped it explicitly                          |
| `http-status-codes` only in `games.ts`            | Same                                                                  |
| `parseId` only in `players` + part of tournaments | Migration in progress; do not finish it without asking                |
| zod only in `player` + `tournament`               | Opportunistic adoption; not a target state                            |
| `nextId` only for games                           | `NOTE` in `lib/id.ts` documents the inconsistency                     |
| Pagination only on `/players`                     | Other lists are small; revisit when one grows                         |
| Idempotency only on `POST /sessions`              | The route most likely to be retried                                   |
| `playerService` exists, no `gameService`          | Class store needed wrapping; games never did                          |
| `me.ts` assumes `user.id == player.id`            | Acknowledged TODO; do not silently unify                              |
| `game_tags.json` is snake_case                    | A previous rename of `listLinks` was reverted (`tagStore: revert listLinks rename (was fine)`) |

---

## In-progress migrations (do not blanket-finish)

1. **useCase extraction.** Done for sessions (start/end/listActive) and games (create, getDetail). Other resources stay route-local. Add a use case when an existing one is nearby, not as a sweep.
2. **`parseId` migration.** Tracked in CHANGELOG. Apply when you are already changing a route.
3. **zod schemas.** Same, opportunistic.
4. **Auth on `POST /sessions`.** Open TODO; leave it.

---

## Removed concepts (do not reintroduce)

The history shows these were tried and pulled out. If a request sounds like it wants one back, surface the prior decision before doing it.

- **Notifications subsystem** (queue, retry, dispatcher, channels: email/sms/webhook). Removed because there is no real provider. If you need a side effect on session events, use the **events bus**.
- **Recommender service** (collaborative-filtering, genre-weighted, cache, debug routes). Removed because cold-start was always bad (`drop CF recommender (cold-start was always bad)`). `/games/top-rated` covers the simplest case.
- **winston logger.** Reverted; deps too heavy.
- **statsCache.** Removed because invalidation was leaking everywhere (`stats: drop cache (invalidation was leaking everywhere)`). Future caches need the bust path designed before they ship.
- **`isNonEmptyString` helper** (`lib/validate.ts`). File is gone; use zod or inline checks.

---

## Concrete lessons from past commits

- **Express route order.** Literal paths must be declared before `:id` paths or they get shadowed. We had this bug once: `fix: /games/top-rated was shadowed by /:id route`.
- **Tag IDs after delete.** Tags use `Math.max(...ids) + 1`, not list length, because we hit a collision after a delete.
- **In-memory caches need TTL from day one.** The first idempotency cache was unbounded; we added TTL + sweep after.
- **`require()` inside handlers** appears in `games.ts` and `auth.ts` to defer load or break cycles. Existing usage is fine; do not add more without a reason.

---

## Tooling

- TypeScript strict, target ES2022, commonjs.
- Tests colocate as `*.test.ts` next to the source they cover. Excluded from `tsc --build`.
- Scripts: `npm run dev` (ts-node-dev), `npm run build`, `npm test`, `npm run lint`, `npm run typecheck`.
- CI runs typecheck → lint → build → test on push and PR.
- Docker: multi-stage; `docker compose up --build` for local.
- Feature flags: `FF_<NAME>` env vars via `lib/featureFlags.ts`. Read at boot; toggling needs a restart. Currently gating tournaments (`FF_TOURNAMENTS`).
- Graceful shutdown on SIGINT/SIGTERM is wired in `src/server.ts`.

---

## Commit style

Lowercase `prefix: short summary`. The prefix is a resource (`sessions:`, `games:`), a layer (`useCases:`, `lib:`, `middleware:`), a doc surface (`readme:`, `changelog:`), or `test:` / `seed:` / `env:` / `ci:`. Cross-cutting commits drop the prefix (`mount tournaments router`, `add multi-stage Dockerfile`). Multi-line bodies are rare; use them when the *why* matters (see `fix: /games/top-rated was shadowed by /:id route` for the template).

---

## If you are about to…

- **Add an endpoint to an existing resource** → match that resource's existing patterns (validation style, store call shape, auth posture). Do not import `respond.ts` or `http-status-codes` outside `games.ts`.
- **Add a new resource** → route + store + types + data file. Skip the service layer unless a class store needs wrapping. Skip the use case layer until the route grows past about 30 lines of orchestration.
- **Add a side effect on session start/end** → emit on the bus and write a listener under `src/listeners/`.
- **Add an in-memory cache or rate-limiter map** → include TTL or a sweep from the first commit.
- **Add a new list endpoint** → return everything by default; skip pagination unless the data set warrants it.
- **Touch a route still using `parseInt(req.params.id)`** → migrate that one to `parseId` while you are there.
- **Touch a manual `typeof` validation** → migrating to zod is welcome but not required.
- **Need persistent state for something new** → start with a JSON file in `data/` and a store module. We have not introduced a real database; do not add one without discussion.
- **See a TODO** → leave it unless the user asks. Many TODOs are deferred decisions, not invitations.
