# Décisions d'architecture (ADR)

| # | Décision | Statut |
|---|---|---|
| [001](001-monolithe-modulaire-api.md) | Monolithe modulaire (API) | Acceptée |
| [002](002-logique-metier-uniquement-dans-fastapi.md) | Logique métier uniquement dans FastAPI | Acceptée |
| [003](003-proxy-api-via-next-js-meme-origine.md) | Proxy `/api/*` via Next.js (même origine) | Acceptée |
| [004](004-jwt-d-acces-court-10-min-refresh-token-rotatif-en.md) | JWT d'accès court (10 min) + refresh token rotatif en base, `authz_version` pour la révocation immédiate ; connexion e-mail/mot de passe ou Google | Acceptée |
| [005](005-isolation-applicative-rls.md) | Isolation applicative + RLS | Acceptée |
| [006](006-journal-financier-en-ajout-seul-trigger.md) | Journal financier en ajout seul + trigger | Acceptée |
| [007](007-montants-en-entiers.md) | Montants en entiers | Acceptée |
| [008](008-uuid-v7.md) | UUID v7 | Acceptée |
| [009](009-neon-en-ligne-postgresql-docker-en-local.md) | Neon en ligne, PostgreSQL Docker en local | Acceptée |
| [010](010-cron-outbox-sans-file-d-attente.md) | Cron + outbox, sans file d'attente | Acceptée |
| [011](011-types-ts-generes-depuis-openapi.md) | Types TS générés depuis OpenAPI | Acceptée |
