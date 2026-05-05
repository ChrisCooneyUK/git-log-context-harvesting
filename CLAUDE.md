# GameNight — Claude Code Context

A small Express + TypeScript service for tracking the games we play together. JSON-file backed, single-instance, no external services.

This file captures **decisions, conventions, and intentional inconsistencies** that the code alone doesn't make obvious. Most of the rules below were derived from the git history — when a rule cites a past pattern, trust the history first and the file structure second.

---

## Quick orientation

```
src/routes/        express routers, one file per resource (plural noun)
src/useCases/      business orchestration; partial migration — see below
src/services/      thin wrappers around stores; only some resources have one
src/middleware/    express middleware
src/lib/           pure helpers, no I/O state
src/listeners/     in-process event handlers
src/schemas/       zod schemas (only player + tournament so far)
data/              json-backed state, one file per resource
```

Entry point: `src/server.ts` → `createApp()` in `src/app.ts`. Routers are mounted there. Listeners register at module load (one call to `registerSessionListeners()` before `createApp`).

---

## Domain vocabulary — use these exact words

| Concept       | Word          | Don't use            |
| ------------- | ------------- | -------------------- |
| A board game  | **game**      | title, board game    |
| A play of one | **session**   | match, round, play   |
| A participant | **player**    | (see Player vs User) |
| Auth identity | **user**      | account, member      |
| A label       | **tag**       | category, label      |
| A score 1-10  | **rating**    | review, vote         |
| Group of sessions | **tournament** | league, series   |

**Player vs User is a deliberate split.** `Player` is who plays; `User` is who logs in. They share an `id` shape but the codebase treats them as separate domains. `me.ts` even has a TODO about the conflation; do not "consolidate" them without explicit instruction.

---

## Resource layers (which exist, which don't)

| Resource    | route       | useCase            | service             | store / repo          | schema (zod)   | data file               |
| ----------- | ----------- | ------------------ | ------------------- | --------------------- | -------------- | ----------------------- |
| games       | yes         | createGame, getGameDetail | —            | `gameStore` (fns)     | —              | `games.json`            |
| players     | yes         | —                  | `playerService`     | `PlayerStore` (class) | `player.ts`    | `players.json`          |
| sessions    | yes         | startSession, endSession, listActiveSessions | — | `SessionRepository` (object) | — | `sessions.json` |
| ratings     | yes         | —                  | —                   | `lib/ratingsData` (fns) | —            | `ratings.json`          |
| tags        | yes         | —                  | —                   | `tagStore` (fns)      | —              | `tags.json`, `game_tags.json` |
| users       | via /auth   | —                  | `services/auth`     | `userStore` (fns)     | —              | `users.json`            |
| tournaments | yes (flag-gated) | —             | `tournamentStandings` | `tournamentStore` (fns) | `tournament.ts` | `tournaments.json`      |
| stats       | yes (read-only aggregator) | —    | —                   | —                     | —              | —                       |

Note the heterogeneity. **This is intentional, not technical debt.** See "Intentional inconsistencies" below.

---

## Cross-cutting patterns

### Result type for useCases

```ts
type Result<T> = { ok: true; ... } | { ok: false; error: string; status?: number };
```

`endSession` carries a `status` so the route can pick 400 vs 404; `startSession` and `createGame` only carry `error` (route always returns 400). Match the convention of the use case nearest to what you're adding.

### Validation

Two patterns coexist:
- **zod**: `src/schemas/*.ts` + `safeParse` in the route. Used by `players.POST` and `tournaments.POST`.
- **manual**: `typeof x !== "string"` style inline in the route or use case. Used everywhere else (auth, ratings, tags, sessions, games).

Don't migrate broadly. Add zod when you're already touching a resource, otherwise leave manual checks alone.

### Auth

JWT (12h TTL), bcryptjs, secret from `JWT_SECRET`. Two middleware in `src/middleware/auth.ts`:
- `requireAuth`, `requireAdmin` — standard composition
- `requireAdminInline` — called from inside the handler (used by `/auth/users` only). Kept on purpose; don't refactor it away.

Auth is applied **per route, not per router**. Current rules:
- `DELETE` everywhere requires auth; `DELETE /games/:id`, `DELETE /tags/:id`, `DELETE` of admin-managed resources require admin.
- `POST /sessions`, `POST /games`, `POST /players` are **unauthenticated** by design (signup wizard uses them). There's a TODO on `POST /sessions` — leave it open, don't close it without asking.
- `POST /ratings` requires auth.

Login throttle: 5 attempts/min/IP, in-memory with periodic sweep.

### Errors / responses

Mostly raw `res.status(N).json({ error: "..." })`. The `lib/respond.ts` helpers (`notFound`, `badRequest`) **only exist to support `routes/games.ts`**. Don't propagate them to other routers — that was the explicit decision when they were introduced ("only used in games router for now"). Same story for `http-status-codes`: only games imports it.

### IDs

Two strategies:
- `lib/id.ts → nextId()` — timestamp-based; **only used by `games`**. There's a `NOTE` in the file that says exactly this.
- "length + 1" or "max + 1" — used by everything else (players, sessions, ratings, tags, tournaments, users).

Don't unify. The note acknowledges the inconsistency and the current data sizes don't justify the migration.

`lib/parseId.ts` exists for safer route param parsing. Migration is partial — `players` and `tournaments.GET /:id` use it; `sessions`, `tags`, `ratings`, `games` still call `parseInt` directly. The CHANGELOG explicitly tracks this as a TODO. Apply parseId when you're already changing a route, but don't sweep the codebase.

### Pagination

Only `GET /players` supports `?page=&pageSize=` (via `lib/paginate.ts`). All other list routes return everything. Don't generalize without a reason.

### Idempotency

`Idempotency-Key` header is honoured **only on `POST /sessions`** (via `middleware/idempotency.ts`). In-memory map, 1h TTL, lazy sweep. Single-instance only — there's a comment about needing redis if we ever scale out.

### Events

`lib/events.ts` is a tiny in-process bus. Two events emitted today: `session.started`, `session.ended`. Listeners live in `src/listeners/`. Use the bus for side effects you'd otherwise add inline at the use case (e.g. logging, future webhook). Don't reach for an external pub/sub.

### Logging

`src/logger.ts` — console-based. **We tried winston and reverted** ("deps too heavy"). Don't reintroduce winston or pino without discussing.

### Request ID

`X-Request-Id` is honoured if the client sends one and echoed on the response. Generated from `crypto.randomUUID()` otherwise. `req.requestId` is set on the express request object (untyped `as any`).

### File writes

`gameStore.saveGames` writes via tmp+rename. The other stores write directly. If you're touching a store's write path, prefer the tmp+rename pattern — but adding it to existing stores in a separate PR is fine.

### Body size

Express JSON body capped at 1mb in `app.ts`.

---

## Intentional inconsistencies — read this before refactoring

These are choices that look like cleanup opportunities but aren't. The git history shows they were considered.

| Inconsistency | Why it stays |
| ------------- | ------------ |
| Store shape varies (class / object / fns) | Each was idiomatic when written; normalising is churn for no gain |
| Naming: `gameStore` vs `SessionRepository` vs `userStore` | Same — the repository word is only on the one that has the richest query surface |
| `respond.ts` helpers only in `games.ts` | Was added scoped on purpose; comment in commit message is explicit |
| `http-status-codes` only in `games.ts` | Same |
| `parseId` in some routes, `parseInt` in others | Migration in progress, do not finish without asking |
| zod for player+tournament only | Same — opportunistic migration |
| `nextId` for games, length-based for everything else | Documented in `lib/id.ts` |
| Pagination only on /players | Other lists are small; revisit if a list grows |
| Idempotency only on POST /sessions | The route most likely to be retried |
| `playerService` exists but no `gameService` | Player path went through one because a class store needed wrapping; games never needed it |
| `me.ts` assumes `user.id == player.id` | Acknowledged TODO, do not silently fix |
| `game_tags.json` is snake_case | tagStore has a `NOTE` that says we'd normalise eventually; a previous rename of `listLinks` was reverted |

When you're tempted to "tidy" any of these, **leave a comment in the PR description noting the existing convention** instead.

---

## In-progress migrations (don't blanket-finish)

1. **useCase extraction**: started for `sessions` (start/end/listActive) and `games` (create, getDetail). Other resources still inline. New CRUD work on a resource that already has use cases should add another; new work elsewhere can stay route-local.
2. **`parseId` migration**: tracked in CHANGELOG. Apply when you're changing a route anyway.
3. **zod schemas**: same — opportunistic, not sweeping.
4. **Auth on `POST /sessions`**: open TODO, leave it.

---

## Removed concepts — do not reintroduce

The history shows these were tried and pulled out. If a request sounds like it wants one of these back, surface the prior decision before doing it.

- **Notifications subsystem** (queue, retry, dispatcher, channels: email/sms/webhook). Removed because no real provider — "we'll revisit when there's a real provider." If you're tempted to add notification on session events, use the **events bus** instead.
- **Recommender service** (collaborative-filtering, genre-weighted, cache, debug routes). Removed because cold-start was always bad. The `/games/top-rated` endpoint covers the simplest use case.
- **winston logger**. Reverted, deps too heavy.
- **statsCache**. Removed because invalidation was leaking everywhere — the cache had to be busted from every write site.
- **`isNonEmptyString` helper** (`lib/validate.ts`). Replaced by zod and inline checks; the file no longer exists.

---

## Concrete lessons embedded in commits

- **Express route order**: literal paths must be declared before `:id` paths or they get shadowed. `fix: /games/top-rated was shadowed by /:id route` is a bug we already had once.
- **Tag IDs after delete**: tags use `Math.max(...ids) + 1`, not list length, because we hit a collision after a delete (`tags: avoid id collision after delete`).
- **Idempotency cache must have TTL**: the first version was unbounded. New in-memory caches should have a cap or sweep from day one.
- **Top-level `require()` inside handlers** is used in a few routes (`games.ts`, `auth.ts`) to break import cycles or defer load. Existing usage is fine; don't add more without a reason.

---

## Tooling & workflow

- TypeScript strict, target ES2022, commonjs output.
- Tests **colocate** with source as `*.test.ts`. Excluded from the `tsc --build` (`tsconfig.json`).
- `npm run dev` (ts-node-dev), `npm run build`, `npm test`, `npm run lint`, `npm run typecheck`.
- CI: typecheck → lint → build → test on push/PR.
- Docker: multi-stage; `docker compose up --build` for local.
- Feature flags: `FF_<NAME>` env vars via `lib/featureFlags.ts`. Read at boot — toggling needs a restart. Currently gating tournaments (`FF_TOURNAMENTS`).
- Graceful shutdown on SIGINT/SIGTERM is wired in `server.ts`.

---

## Commit style

Most commits follow `prefix: short summary` in lowercase, with the prefix being either a resource (`sessions:`, `games:`), a layer (`useCases:`, `lib:`, `middleware:`), a doc surface (`readme:`, `changelog:`), or `test:` / `seed:` / `env:` / `ci:`. Some commits omit the prefix when they're truly cross-cutting (e.g. `mount tournaments router`). Match the pattern of the commits nearest to what you're touching.

---

## If you're about to…

- **Add an endpoint to an existing resource** → match that resource's existing patterns (validation style, store call shape, auth posture). Don't import `respond.ts` or `http-status-codes` outside `games.ts`.
- **Add a new resource** → route + store + types + data file. Skip the service layer unless there's a reason. Skip the use case layer until the route grows past ~30 lines of orchestration logic.
- **Add a side effect on session start/end** → use the events bus (`emit("session.started", ...)` already happens) and add a listener in `src/listeners/`.
- **Add an in-memory cache or rate-limiter map** → include a TTL or sweep from the first commit.
- **Add a new list endpoint** → don't add pagination unless the data set warrants it. The convention is "return everything" by default.
- **Touch a route that uses `parseInt(req.params.id)`** → migrate that one to `parseId` while you're there.
- **Touch a POST that has manual `typeof` validation** → migrating to zod is welcome but not required. If you do, add a schema in `src/schemas/`.
- **Need persistent state for something new** → start with a JSON file in `data/` and a store module. We have not introduced a real database; don't add one without discussion.
- **See a TODO** → leave it unless the user asks. Many TODOs are decisions to defer, not invitations.
