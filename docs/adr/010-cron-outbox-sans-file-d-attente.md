# ADR 010 — Cron + outbox, sans file d'attente

- **Statut** : acceptée
- **Date** : 2026-12-02
- **Décideurs** : porteur du projet (validation), Claude (proposition)

## Contexte
Voir [architecture.md](../architecture.md), section 12 et sections liées.

## Décision
Cron + outbox, sans file d'attente

## Alternative écartée
Celery / arq + Redis

## À revoir si
Volume de jobs ou besoin de temps réel
