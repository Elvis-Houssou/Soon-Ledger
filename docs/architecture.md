# Architecture SOON LEDGER — v1 (validée le 2 décembre 2026)

> Rédigée le 2 décembre 2026. Base : [MVP_SOON_LEDGER.md](product/mvp.md) (périmètre validé) et la stack retenue (Next.js + FastAPI + Neon).
> Une fois validé, ce document devient `docs/architecture.md` du dépôt `Elvis-Houssou/Soon-Ledger`, et chaque décision de la section 12 devient un ADR dans `docs/adr/`.

---

## 1. Vue d'ensemble

```mermaid
flowchart LR
    U["Navigateur / PWA mobile"] -->|HTTPS| W["apps/web<br/>Next.js (Vercel)"]
    W -->|"/api/* (proxy même origine)"| A["apps/api<br/>FastAPI (Render ou Railway)"]
    A -->|SQL + RLS| DB[("Neon PostgreSQL")]
    A -->|URL signées| R2[("Cloudflare R2<br/>preuves")]
    U -.->|"upload direct (URL signée)"| R2
    A -->|e-mails| RS["Resend"]
    C["Cron hébergeur"] -->|"commandes Python"| A
    A --> S["Sentry"]
    W --> S
```

- **Un monolithe modulaire côté API**, pas de microservices : une seule équipe, un domaine encore jeune. Les frontières entre modules sont imposées par l'outillage (section 3.3) pour pouvoir en extraire un plus tard si un jour c'est justifié.
- **Toute la logique métier vit dans l'API** (règlement, récidive, décideurs, plafond, report, permissions). Le front ne prend aucune décision métier : il affiche, il guide, il appelle l'API.
- **Le front parle à l'API via `/api/*` sur son propre domaine** (rewrite Next.js). Résultat : pas de CORS, les cookies d'authentification restent « first-party », même configuration en local et en production.

## 2. Principes non négociables

1. **Isolation des organisations** : double barrière, filtre applicatif + RLS PostgreSQL. Un test automatique prouve qu'une organisation A ne lit jamais les données de B.
2. **Constat ≠ décision** : aucun code ne crée une sanction sans décision humaine enregistrée.
3. **Journal financier en ajout seul** : aucune mise à jour ni suppression, même par un Admin ou par erreur de code (trigger SQL qui le refuse). Corrections = écritures inverses.
4. **Audit chaîné** : chaque action importante laisse un événement horodaté, avec une empreinte qui dépend de la précédente.
5. **Règlement versionné, non rétroactif** : un manquement garde la version de règlement et la politique en vigueur au moment des faits.
6. **Tout est réglable par organisation**, à partir de modèles (Strict, Équilibré, Souple, Personnalisé).
7. **Les règles de calcul sont du code pur**, sans base de données ni réseau, couvert par des tests exhaustifs.
8. **Aucun écran statique** : chaque écran est branché à l'API réelle, avec états de chargement, vide, erreur et succès, et des données de démonstration (seed Émetis).

## 3. Dépôt et arborescence

### 3.1 Racine (monorepo)

```
Soon-Ledger/
├── apps/
│   ├── api/                  # Python 3.13 + FastAPI
│   └── web/                  # Next.js + TypeScript
├── packages/
│   └── api-types/            # Types TS générés depuis l'OpenAPI de l'API (jamais édités à la main)
├── docs/
│   ├── architecture.md       # ce document
│   ├── adr/                  # 0001-monolithe-modulaire.md, ...
│   ├── product/              # MVP, politique de responsabilisation, barème Émetis
│   └── design/               # direction visuelle, maquettes validées, motion
├── infra/
│   └── docker-compose.yml    # PostgreSQL 17 local (+ Mailpit pour voir les e-mails en local)
├── .github/
│   ├── workflows/            # ci.yml (lint, types, tests, build), e2e.yml
│   └── pull_request_template.md
├── package.json              # scripts pnpm : infra:up, dev:api, dev:web, migrate, test:api, lint:api, lint:web (pas de make sous Windows)
├── pnpm-workspace.yaml
├── .editorconfig  .gitignore  .env.example (aucun secret)
└── README.md
```

### 3.2 API — `apps/api`

```
apps/api/
├── pyproject.toml            # géré par uv ; Ruff, mypy strict, pytest, import-linter configurés ici
├── alembic.ini
├── migrations/               # Alembic : une migration par changement de schéma, relue en PR
├── src/soon_ledger/
│   ├── main.py               # création de l'app FastAPI, montage des routeurs, middlewares
│   ├── core/                 # transverse, sans logique métier
│   │   ├── config.py         # Pydantic Settings (lit .env)
│   │   ├── db.py             # moteur SQLAlchemy async, session par requête, SET LOCAL app.org_id
│   │   ├── security.py       # Argon2id, JWT + refresh tokens, CSRF (vérification Origin)
│   │   ├── tenancy.py        # dépendance « organisation courante + appartenance + rôle »
│   │   ├── errors.py         # erreurs métier → réponses RFC 9457 (problem+json)
│   │   ├── events.py         # bus d'événements interne (synchrone, dans la transaction)
│   │   ├── clock.py          # horloge injectable (tests déterministes sur les délais)
│   │   └── calendar.py       # jours ouvrés, fériés, fuseau de l'organisation
│   ├── modules/
│   │   ├── identity/         # comptes, JWT + refresh, Google OAuth, acceptation d'invitation, 2FA admin
│   │   ├── organizations/    # organisations, membres, invitations, rôles, absences
│   │   ├── policy/           # politique de responsabilisation : modèles, réglages, versions
│   │   ├── work/             # projets, domaines, tâches, assignations, commentaires, blocages
│   │   ├── proofs/           # groupes ET/OU, exigences, alternatives, soumissions, revues
│   │   ├── rulebook/         # règlements, versions figées, règles (catégories, montants)
│   │   ├── accountability/   # manquements, justifications, décisions (1 ou 2 décideurs)
│   │   ├── finance/          # journal append-only, plafond, report, clôture, répartition
│   │   ├── files/            # URL signées R2, contrôle type/taille
│   │   ├── notifications/    # in-app + outbox e-mail
│   │   ├── audit/            # événements chaînés, export CSV
│   │   └── dashboards/       # lectures agrégées (lecture seule, pas de règles)
│   ├── jobs/                 # commandes lancées par le cron : detect_overdue, deadlines, send_outbox, close_month
│   └── seed/                 # données de démo : organisation Émetis, barème §3.3 bis
└── tests/
    ├── unit/                 # domaine pur : policy, finance, récidive, calendrier (les plus nombreux)
    ├── integration/          # services + vraie base PostgreSQL (Docker), RLS compris
    └── api/                  # endpoints via httpx : permissions, isolation entre organisations
```

**Structure identique dans chaque module** (exemple `accountability/`) :

```
accountability/
├── router.py        # HTTP uniquement : valide l'entrée, appelle le service, renvoie le schéma
├── schemas.py       # modèles Pydantic d'entrée/sortie (= contrat OpenAPI)
├── service.py       # cas d'usage : « constater », « justifier », « décider » ; transaction, audit, événements
├── domain.py        # règles pures : machine à états du manquement, options autorisées (avertissement d'abord, récidive)
├── repository.py    # requêtes SQLAlchemy, rien d'autre
├── models.py        # tables SQLAlchemy du module
└── public.py        # ce que les autres modules ont le droit d'appeler (interface publique)
```

### 3.3 Règles de dépendance (vérifiées en CI par `import-linter`)

- Dans un module : `router → service → (domain, repository)`. `domain.py` n'importe ni SQLAlchemy, ni FastAPI, ni le réseau.
- Entre modules : on passe **uniquement** par `public.py` de l'autre module, ou par un événement interne (ex. `DecisionRendered` → `finance` crée l'écriture « sanction due »). Interdit d'importer les `models` ou le `repository` d'un autre module.
- `core/` n'importe aucun module.
- Toute violation casse la CI.

### 3.4 Web — `apps/web`

```
apps/web/
├── next.config.ts            # rewrite /api/* → API ; en-têtes de sécurité (CSP, etc.)
├── public/                   # icônes PWA, favicon, logo (depuis branding/kit)
├── src/
│   ├── app/                  # routes UNIQUEMENT (fichiers minces)
│   │   ├── (auth)/           # inscription d'organisation, connexion (mot de passe / Google), acceptation d'invitation, mot de passe oublié
│   │   ├── (app)/[org]/      # espace d'une organisation (slug dans l'URL)
│   │   │   ├── page.tsx              # tableau de bord
│   │   │   ├── tasks/                # liste, kanban, [taskId]
│   │   │   ├── projects/
│   │   │   ├── reviews/
│   │   │   ├── accountability/       # manquements, [breachId]
│   │   │   ├── rulebook/
│   │   │   ├── finance/              # visible seulement si le module est activé
│   │   │   └── settings/             # organisation, membres, politique, finance
│   │   ├── manifest.ts       # PWA
│   │   └── layout.tsx
│   ├── features/             # un dossier par domaine, miroir des modules de l'API
│   │   └── tasks/
│   │       ├── components/   # TaskCard, TaskKanban, QuickCreateSheet…
│   │       ├── queries.ts    # hooks TanStack Query (clés, invalidations, mises à jour optimistes)
│   │       └── forms.ts      # schémas Zod des formulaires
│   ├── components/
│   │   ├── ui/               # shadcn/ui (copiés, adaptés aux tokens)
│   │   ├── motion/           # primitives d'animation communes (apparition, liste, panneau)
│   │   └── layout/           # sidebar, topbar, états vides, squelettes
│   ├── lib/
│   │   ├── api.ts            # client openapi-fetch typé par packages/api-types
│   │   └── format.ts         # dates (fuseau org), montants FCFA
│   └── styles/
│       ├── tokens.css        # repris de branding/tokens.css
│       └── globals.css
└── tests/
    ├── unit/                 # Vitest + Testing Library
    └── e2e/                  # Playwright : les 5 parcours du MVP
```

## 4. Données et isolation

| Sujet | Choix |
|---|---|
| Identifiants | UUID v7 (triables dans le temps, non devinables) |
| Montants | Entiers (`bigint`) en unité de la devise ; FCFA n'a pas de centimes. Jamais de `float`. |
| Dates | `timestamptz` en UTC ; jours ouvrés, échéances et « mois » calculés dans le fuseau de l'organisation |
| Multi-organisation | `organization_id` sur toutes les tables métier. Dépendance FastAPI qui vérifie l'appartenance, puis `SET LOCAL app.org_id` dans la transaction. Politiques RLS sur chaque table. L'API se connecte avec un rôle PostgreSQL **sans** droit de contourner le RLS. |
| Suppression | Jamais physique pour les données métier : désactivation ou annulation motivée |
| Politique versionnée | Chaque changement de réglages crée une `policy_version` figée ; un manquement référence la version de règlement et la version de politique en vigueur à la date des faits |
| Journal financier | Table `financial_event` en ajout seul : trigger qui rejette `UPDATE` et `DELETE`. Soldes, dettes, reports = calculés (avec un instantané à chaque clôture mensuelle) |
| Audit | `audit_event` avec `hash = sha256(précédent_hash + contenu)` par organisation |
| Migrations | Alembic, une par PR, testées en CI sur une base vide **et** sur la base de seed |
| Neon | Une branche de base pour la production, une pour la préproduction, une éphémère par PR (plus tard) |

## 5. Authentification et autorisations

**Inscription (décision du 2 déc. 2026)** :
- Seule une **organisation** s'inscrit. La personne qui l'inscrit devient son premier Admin.
- Aucun compte personnel libre : un membre n'entre que par **invitation** envoyée depuis la plateforme à son e-mail.
- Connexion et inscription par **e-mail + mot de passe** ou **Google** (OAuth 2.0 / OpenID Connect). Pour une invitation, le compte Google doit avoir la même adresse que l'invitation.
- **Un seul compte par personne**, qui peut appartenir à plusieurs organisations (sélecteur d'organisation) ; chaque organisation ne voit que ses données.

**Jetons (décision du 2 déc. 2026) : JWT + refresh token**
- **JWT d'accès** signé, valable **10 min**, dans un cookie `HttpOnly; Secure; SameSite=Lax`. Contenu : utilisateur, organisation active, rôle, `authz_version`.
- **Refresh token** opaque, stocké **haché en base**, **rotatif** (remplacé à chaque usage ; la réutilisation d'un ancien jeton révoque toute la famille → protection contre le vol).
- **« Rester connecté »** : refresh token de **30 jours** ; sinon **12 h**, et cookie de session du navigateur.
- **Changement de rôle, retrait d'une organisation, désactivation** : l'API incrémente `authz_version` du membre. Le prochain renouvellement émet un JWT avec les nouveaux droits ; dans l'intervalle, un JWT dont la version est dépassée est refusé, car l'API compare la version à celle du membre en base (une lecture par clé primaire, dans la transaction déjà ouverte pour le RLS ; un cache mémoire serait faux avec plusieurs instances). Effet : **immédiat**.
- **Actions sensibles** (décider, enregistrer un paiement, changer les rôles, activer la finance) : le rôle est en plus revérifié en base.
- **Déconnexion** : le refresh token est révoqué en base et les cookies sont effacés ; « se déconnecter de tous les appareils » révoque tous les refresh tokens de l'utilisateur.
- Changement d'organisation active : nouveau JWT émis pour cette organisation.
- Mots de passe hachés en **Argon2id** ; réinitialisation du mot de passe par e-mail (jeton à usage unique, 15 min) ; pas de lien magique ; **2FA TOTP** facultative, recommandée dans « Mon compte » ; `REQUIRE_ADMIN_2FA=true` l'impose aux Admins (Sprint 6).
- CSRF : `SameSite=Lax` + vérification de l'en-tête `Origin` sur toute requête qui modifie.
- Limitation de débit sur la connexion, l'inscription et la réinitialisation du mot de passe.
- **Autorisation en 3 niveaux**, tous dans l'API :
  1. appartenance à l'organisation (sinon 404, pour ne rien révéler) ;
  2. rôle (matrice §4 du MVP) ;
  3. règles métier : personne ne décide de son propre dossier, nombre de décideurs, « avertissement d'abord ».
- Le front masque ce qui n'est pas permis, mais **ne protège rien** : c'est l'API qui refuse.

## 6. Le cœur métier (code pur, sur-testé)

| Composant | Rôle | Tests |
|---|---|---|
| `policy.domain` | Applique les modèles et réglages ; dit pour un manquement donné : délai de justification, options possibles, nombre de décideurs | Toutes les combinaisons de réglages des 4 modèles |
| `accountability.domain` | Machine à états du manquement ; « avertissement d'abord » ; récidive (portée globale ou par catégorie, fenêtre mois calendaire / N jours / N mois) ; double décision (accord, désaccord → sans suite) | Tests par table + tests de propriétés (Hypothesis) |
| `finance.domain` | Plafond, excédent compté le mois suivant, dette, répartition 50/50 entre éligibles | Exemples du MVP (65 000 → 50 000 + 15 000, etc.) et propriétés : la somme ne se perd jamais |
| `core.calendar` | Jours ouvrés, fériés, fuseau, suspension pendant une absence | Cas limites : fin de mois, week-end, changement d'année |
| `rulebook.domain` | Choix de la règle applicable selon la date des faits | Changement de version en cours de mois |

## 7. Traitements planifiés et e-mails

- Pas de file d'attente ni de Redis au MVP : le **cron de l'hébergeur** lance des commandes Python (`python -m soon_ledger.jobs detect_overdue`, etc.). Sur une offre sans cron (Render gratuit), l'API envoie elle-même l'outbox (`OUTBOX_LOOP_SECONDS`) et GitHub Actions appelle `POST /api/v1/jobs/{nom}` avec `JOBS_TOKEN`.
- Chaque job est **idempotent** (relançable sans doublon) et journalisé.
- **Outbox** : un e-mail est d'abord écrit en base dans la même transaction que l'action, puis envoyé par `send_outbox`. Aucun e-mail perdu si Resend est indisponible ; aucun e-mail envoyé si l'action échoue.
- Jobs : `detect_overdue` (suggère des manquements de retard, ne décide jamais), `deadlines` (J-1, délai de justification dépassé → « À examiner »), `send_outbox`, `close_month` (instantané financier).

## 8. Fichiers (preuves)

- Le navigateur demande une URL signée à l'API, envoie le fichier **directement** à R2, puis confirme l'upload à l'API (qui vérifie la taille et l'existence de l'objet).
- En local, `infra/docker-compose.yml` lance **RustFS** (compatible S3) ; `python scripts/create_bucket.py` crée le seau.
- Clés de stockage préfixées par organisation ; type MIME et taille limités (10 Mo au MVP) ; lecture uniquement via URL signée courte.
- Une preuve soumise n'est jamais modifiée : une nouvelle soumission crée une nouvelle version.

## 9. Conventions d'API

- REST sous `/api/v1`, noms de ressources au pluriel, organisation dans le chemin : `/api/v1/orgs/{org_id}/tasks`.
- Erreurs au format **RFC 9457** (`application/problem+json`) avec un `code` métier stable (ex. `BREACH_SELF_DECISION_FORBIDDEN`), traduit côté front.
- Pagination par curseur ; filtres explicites.
- `Idempotency-Key` obligatoire sur les écritures financières.
- Le contrat OpenAPI est la source de vérité : `pnpm types` régénère `packages/api-types`. La CI échoue si les types commités ne correspondent pas à l'API.

## 10. Front : design, interactions, motion

**Méthode par écran** (avec les skills de design disponibles : direction artistique, maquette haute fidélité, construction, revue finale, revue motion) :
1. **Direction** : on part de la charte (navy, bleu #2563EB, Inter, Lucide) et des maquettes ChatGPT corrigées ; on fixe l'univers « Clear Structure » (clair, usage quotidien).
2. **Maquette validée** par vous avant de coder l'écran.
3. **Construction branchée sur l'API réelle**, jamais de données en dur dans les composants.
4. **Revue** : conformité à la maquette, accessibilité (WCAG AA : contrastes, clavier, lecteurs d'écran), mobile.

**Ce qui rend l'application vivante, pas statique** :
- 4 états pour chaque vue : chargement (squelettes), vide (message utile + action), erreur (cause + réessayer), contenu.
- Mises à jour **optimistes** (déplacer une carte du kanban, cocher un critère) avec retour arrière si l'API refuse.
- Motion avec **GSAP** (`gsap` + `@gsap/react`, hook `useGSAP` avec nettoyage automatique) : transitions 180–320 ms, entrée des panneaux, réordonnancement du kanban, compteurs des KPI ; tout respecte `prefers-reduced-motion`. Primitives communes dans `components/motion/` (registre animé des écrans d'accès, `Reveal`, `CountUp`).
- L'espace connecté (`/[org]/…`) se rend **dans le navigateur** : les cookies de session ne partent que vers `/api`, le serveur Next ne connaît pas l'utilisateur (`export const instant = false` sur ces routes). Les écrans d'accès, eux, sont pré-rendus.
- Raccourcis clavier (`C` créer une tâche, `/` rechercher), palette de commandes.
- Notifications in-app en temps quasi réel (polling léger au MVP ; SSE plus tard si besoin).
- Formulaires : validation immédiate (Zod), messages clairs, brouillon conservé.

## 11. Qualité, CI et workflow Git

| Étape | Outil |
|---|---|
| Python | uv, Ruff (lint + format), mypy strict, import-linter, pytest (+ Hypothesis), couverture ≥ 90 % sur `domain.py` |
| TypeScript | pnpm, ESLint, Prettier, `tsc --noEmit`, Vitest, Playwright |
| CI (GitHub Actions, sur chaque PR) | lint → types → tests unitaires → tests d'intégration (PostgreSQL en service) → build web → vérification des types générés → e2e |
| Branches | `main` protégée ; une branche par fonctionnalité (`feat/tasks-kanban`) ; PR obligatoire, CI verte avant fusion ; vous relisez et fusionnez |
| Commits | Conventional Commits (`feat:`, `fix:`, `chore:`…) |
| Sécurité | Dependabot, `pip-audit`, `pnpm audit`, aucun secret dans le dépôt |

## 12. Décisions d'architecture (deviendront des ADR)

| # | Décision | Alternative écartée | À revoir si… |
|---|---|---|---|
| 001 | Monolithe modulaire (API) | Microservices | Un module a des besoins de charge ou de déploiement propres |
| 002 | Logique métier uniquement dans FastAPI | Logique répartie entre Next.js et l'API | — |
| 003 | Proxy `/api/*` via Next.js (même origine) | Appels directs cross-origin + CORS | La latence du proxy devient mesurable |
| 004 | JWT d'accès court (10 min) + refresh token rotatif en base, `authz_version` pour la révocation immédiate ; connexion e-mail/mot de passe ou Google | Sessions opaques en base | — |
| 005 | Isolation applicative + RLS | Une seule des deux barrières | — |
| 006 | Journal financier en ajout seul + trigger | Soldes modifiables | — |
| 007 | Montants en entiers | Décimaux / flottants | Devise à centimes ajoutée (on passe en unités mineures) |
| 008 | UUID v7 | Entiers auto-incrémentés | — |
| 009 | Neon en ligne, PostgreSQL Docker en local | Neon partout | — |
| 010 | Cron + outbox, sans file d'attente | Celery / arq + Redis | Volume de jobs ou besoin de temps réel |
| 011 | Types TS générés depuis OpenAPI | Types écrits à la main | — |

## 13. Configuration et secrets (je vous ferai signe au moment voulu)

Tous les fichiers `.env` restent sur votre machine et dans les tableaux de bord des hébergeurs ; le dépôt ne contient que `.env.example`.

| Variable | Quand | Qui la fournit |
|---|---|---|
| `DATABASE_URL` (local) | Sprint 0 | Moi (PostgreSQL Docker, valeur de développement) |
| `JWT_SIGNING_KEY` | Sprint 0 | Moi en local ; générée par vous en production |
| `TOTP_ENCRYPTION_KEY` | Sprint 6 (2FA) | Moi en local ; générée par vous en production (jamais modifiée ensuite) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Sprint 0 (connexion Google) | **Vous** (Google Cloud Console, écran de consentement OAuth) |
| `DATABASE_URL` Neon (prod / préprod) | Mise en ligne | **Vous** (compte Neon) |
| `S3_ENDPOINT` (`https://<compte>.r2.cloudflarestorage.com`), `S3_REGION=auto`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET` | Sprint 2 (preuves), en production | **Vous** (compte Cloudflare R2, avec une règle CORS autorisant `PUT` depuis l'origine du front) |
| `SMTP_HOST`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `MAIL_FROM` | Sprint 5 (e-mails réels ; Mailpit en local avant) | **Vous** (Brevo en attendant un domaine, puis Resend ; voir `.env.example`) |
| `SENTRY_DSN` (web + api) | Mise en ligne | **Vous** (compte Sentry) |
| Accès Vercel et Render/Railway | Mise en ligne | **Vous** |

## 14. Ce que je vous demande de valider

1. Le découpage en **modules** de l'API (section 3.2) et les **règles de dépendance** (3.3).
2. L'**arborescence** du monorepo et du front (3.1, 3.4).
3. Le **proxy même origine** (section 1) et l'**authentification** JWT + refresh token + Google (section 5).
4. Les **11 décisions** de la section 12.
5. La **méthode design** par écran (section 10) : maquette validée par vous avant chaque écran.
