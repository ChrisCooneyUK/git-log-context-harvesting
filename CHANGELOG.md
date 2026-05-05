# Changelog

## Unreleased
- /sessions: ?gameId filter
- /players: ?q= search
- /me/sessions
- /games/by-genre/:genre
- in-process events (`session.started`, `session.ended`)
- /stats summary + by-game (no cache — invalidation got messy)
- /players/import (csv) and /players/export.csv
- pagination on /players (other resources still load everything)
- idempotency middleware on POST /sessions
- graceful shutdown on SIGINT/SIGTERM
- request id echoed on response (X-Request-Id)
- logger: tried winston, reverted (deps too heavy for our use)
- tournaments (experimental — name, attach sessions, standings)
- session routes now go through useCases (start/end/listActive)
- removed recommender (was not pulling its weight)
- removed notifications subsystem (we'll revisit when there's a real provider)
- tags + game tagging
- auth (signup, login, JWT, requireAuth/requireAdmin middleware)
- TODO: migrate session routes to parseId

## 0.1.0
- games, players, sessions, ratings APIs
- file-backed storage (json)
