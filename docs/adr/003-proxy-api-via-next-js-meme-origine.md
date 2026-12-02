# ADR 003 — Proxy `/api/*` via Next.js (même origine)

- **Statut** : acceptée
- **Date** : 2026-12-02
- **Décideurs** : porteur du projet (validation), Claude (proposition)

## Contexte
Voir [architecture.md](../architecture.md), section 12 et sections liées.

## Décision
Proxy `/api/*` via Next.js (même origine)

## Alternative écartée
Appels directs cross-origin + CORS

## À revoir si
La latence du proxy devient mesurable
