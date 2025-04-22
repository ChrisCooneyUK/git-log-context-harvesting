# Changelog

## Unreleased
- recommender accuracy is poor on cold-start; investigating
- recommendations engine (avg + collaborative filtering, genre)
- recommendation cache with TTL
- tags + game tagging
- notifications (email/sms/webhook stubs, rate limits, retry)
- auth (signup, login, JWT, requireAuth/requireAdmin middleware)
- TODO: migrate session routes to parseId

## 0.1.0
- games, players, sessions, ratings APIs
- file-backed storage (json)
