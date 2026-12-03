-- Exécuté une seule fois à la création du volume local.
-- Deux rôles, comme en production (Neon) :
--   postgres  : propriétaire du schéma, utilisé uniquement par les migrations Alembic ;
--   soon_app  : utilisé par l'API, sans BYPASSRLS ni propriété des tables => le RLS s'applique toujours.
CREATE ROLE soon_app LOGIN PASSWORD 'soon_app' NOSUPERUSER NOBYPASSRLS;
GRANT CONNECT ON DATABASE soon_ledger TO soon_app;

CREATE DATABASE soon_ledger_test;
GRANT CONNECT ON DATABASE soon_ledger_test TO soon_app;
