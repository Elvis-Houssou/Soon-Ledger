# Soon-Ledger

**SOON LEDGER** : SaaS B2B de suivi des engagements, des preuves de travail et de la responsabilisation au sein des organisations (tâches, preuves ET/OU, revues, règlement versionné, manquements, décisions humaines, module financier optionnel).

## État
Sprints 0 à 6 livrés (7 décembre 2026). Sprint 7 : mise en ligne préparée pour le pilote Émetis, voir [docs/deploiement.md](docs/deploiement.md).

## Stack
- `apps/web` : Next.js + TypeScript, Tailwind, shadcn/ui, Motion (PWA)
- `apps/api` : Python 3.13 + FastAPI, SQLAlchemy 2, Alembic
- Base : Neon (PostgreSQL), PostgreSQL Docker en local
- Fichiers : Cloudflare R2 · E-mails : Resend · Erreurs : Sentry · CI : GitHub Actions

## Documentation
- [Architecture](docs/architecture.md) et [décisions (ADR)](docs/adr/README.md)
- [Périmètre du MVP, modèle de données, rôles](docs/product/mvp.md)
- [Kit de marque](docs/design/branding/README.md) et [maquettes v1](docs/design/maquettes/README.md)
- [Mise en ligne (Neon, Render, Vercel)](docs/deploiement.md)

## Démarrer en local
Prérequis : Docker Desktop, Node 22 + pnpm, Python 3.13 + uv (`python -m pip install uv`).

```powershell
pnpm install
pnpm infra:up      # PostgreSQL (port 5433) + Mailpit (http://localhost:8025)
pnpm migrate       # schéma de la base
pnpm dev:api       # http://localhost:8000/api/v1/docs
pnpm dev:web       # http://localhost:3000
```

Vérifications : `pnpm lint:api`, `pnpm test:api`, `pnpm lint:web`.

Après un changement de l'API : `pnpm types` régénère `packages/api-types` (types TypeScript du front, à commiter).
