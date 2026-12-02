# Soon-Ledger

**SOON LEDGER** : SaaS B2B de suivi des engagements, des preuves de travail et de la responsabilisation au sein des organisations (tâches, preuves ET/OU, revues, règlement versionné, manquements, décisions humaines, module financier optionnel).

## État
Architecture validée le 2 décembre 2026. Sprint 0 (fondations) à venir.

## Stack
- `apps/web` : Next.js + TypeScript, Tailwind, shadcn/ui, Motion (PWA)
- `apps/api` : Python 3.13 + FastAPI, SQLAlchemy 2, Alembic
- Base : Neon (PostgreSQL), PostgreSQL Docker en local
- Fichiers : Cloudflare R2 · E-mails : Resend · Erreurs : Sentry · CI : GitHub Actions

## Documentation
- [Architecture](docs/architecture.md) et [décisions (ADR)](docs/adr/README.md)
- [Périmètre du MVP, modèle de données, rôles](docs/product/mvp.md)
- [Kit de marque](docs/design/branding/README.md) et [maquettes v1](docs/design/maquettes/README.md)
