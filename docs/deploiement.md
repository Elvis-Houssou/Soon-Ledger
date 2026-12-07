# Mise en ligne (pilote Émetis)

Architecture : **Vercel** (site Next.js) → relais `/api/*` → **Render** (API FastAPI + traitements planifiés) → **Neon** (PostgreSQL). Fichiers de preuve sur **Cloudflare R2**, e-mails par **Brevo** (provisoire, en attendant un domaine).

Les étapes marquées **Vous** demandent un compte ou une clé : elles ne peuvent pas être faites à votre place. Aucune valeur secrète ne va dans le dépôt : elles se saisissent dans les tableaux de bord.

## 1. Base de données — Neon (Vous)

1. Créez un projet Neon, région **AWS Europe Central 1 (Frankfurt)** (proche de Render Frankfurt). Gardez la base créée par défaut, `neondb`.
2. Dans **SQL Editor**, créez le rôle de l'API (sans contournement du RLS) en choisissant un mot de passe long :
   ```sql
   CREATE ROLE soon_app LOGIN PASSWORD '<mot de passe long>' NOSUPERUSER NOBYPASSRLS;
   GRANT CONNECT ON DATABASE neondb TO soon_app;
   SELECT rolname, rolbypassrls FROM pg_roles WHERE rolname = 'soon_app';  -- doit afficher false
   ```
3. Notez deux chaînes de connexion, **sans** le suffixe `-pooler` dans l'hôte (le pooler casse les requêtes préparées d'asyncpg) :
   - `MIGRATION_DATABASE_URL` = rôle propriétaire : `postgresql+psycopg://<propriétaire>:<mdp>@<hôte>/neondb?sslmode=require`
   - `DATABASE_URL` = rôle `soon_app` : `postgresql+asyncpg://soon_app:<mdp>@<hôte>/neondb?ssl=require`
     (asyncpg veut `ssl=require`, pas `sslmode`).

Ne créez pas `soon_app` depuis l'onglet Roles de la console : un rôle créé là y reçoit des droits étendus (`neon_superuser`) ; le RLS doit s'appliquer à lui.

Les migrations s'exécutent au démarrage de l'API et donnent leurs droits à `soon_app`.

## 2. Fichiers — Cloudflare R2 (Vous)

1. Créez un seau `soon-ledger` et un jeton d'API R2 « lecture et écriture d'objets » limité à ce seau.
2. Notez : `S3_ENDPOINT` (`https://<id-compte>.r2.cloudflarestorage.com`), `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`.
3. CORS du seau (le navigateur envoie les preuves directement à R2) : origine = l'adresse Vercel, méthodes `PUT`, `GET`, `HEAD`, en-têtes `*`. Le script `apps/api/scripts/create_bucket.py`, lancé avec les variables de production, pose la même règle.

## 3. API et traitements planifiés — Render (Vous, puis automatique)

1. Sur Render : **New → Blueprint**, choisissez le dépôt GitHub et la branche ; Render lit `render.yaml` et crée :
   - `soon-ledger-api` (service web, offre *starter* : il ne s'endort pas) ;
   - `soon-ledger-deadlines` (chaque jour à 6 h UTC) ;
   - `soon-ledger-send-outbox` (chaque minute).
2. Remplissez le groupe de variables **soon-ledger-api** :

| Variable | Valeur |
|---|---|
| `DATABASE_URL`, `MIGRATION_DATABASE_URL` | Étape 1 |
| `JWT_SIGNING_KEY` | Chaîne aléatoire (commande ci-dessous) |
| `TOTP_ENCRYPTION_KEY` | Chaîne aléatoire, **différente** ; ne plus jamais la changer |
| `WEB_ORIGIN` | `https://<projet>.vercel.app` (étape 4 ; mettez une valeur provisoire puis corrigez) |
| `SMTP_USERNAME`, `SMTP_PASSWORD`, `MAIL_FROM` | Brevo, voir `apps/api/.env.example` |
| `S3_*` | Étape 2 |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Étape 5 (facultatif au premier déploiement) |

Chaîne aléatoire, dans PowerShell 5.1 :
```powershell
$b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)
```

3. Vérifiez : `https://soon-ledger-api.onrender.com/api/v1/health` répond `{"status": "ok"}`. En production, l'API refuse de démarrer si une clé de développement est restée.

## 4. Site — Vercel (Vous)

1. **Add New → Project**, même dépôt. **Root Directory** : `apps/web` (Next.js détecté).
2. Variables d'environnement :
   - `API_ORIGIN` = `https://soon-ledger-api.onrender.com` (lue **au build** : redéployez si elle change) ;
   - `ENABLE_EXPERIMENTAL_COREPACK` = `1` (le dépôt fixe sa version de pnpm dans `package.json`).
3. Déployez, puis reportez l'adresse obtenue dans `WEB_ORIGIN` sur Render (et dans le CORS R2). Render redémarre l'API.

Le navigateur ne parle qu'à Vercel : cookies et en-tête `Origin` restent sur une seule origine (ADR 003).

## 5. Connexion Google (Vous, facultatif)

Dans Google Cloud Console, client OAuth « Application Web » :
- origine JavaScript autorisée : `https://<projet>.vercel.app` ;
- URI de redirection : `https://<projet>.vercel.app/api/v1/auth/google/callback`.

## 6. Premiers pas

1. Ouvrez le site, créez l'organisation Émetis : le premier compte est Admin.
2. L'Admin active la double vérification (écran imposé), note ses codes de secours.
3. Paramètres → Général : fuseau, jours ouvrés, jours fériés de l'année.
4. Invitez les membres ; vérifiez qu'un e-mail d'invitation arrive (outbox envoyée chaque minute).

## Points d'attention

- **Coûts** : l'offre *starter* de Render et les tâches planifiées sont payantes ; l'offre gratuite de Vercel est réservée à un usage non commercial. À trancher avant le pilote.
- **Clé 2FA** : changer `TOTP_ENCRYPTION_KEY` rend toutes les doubles vérifications inutilisables.
- **Limites de connexion** : calculées sur l'IP réelle transmise par Vercel (`--proxy-headers`).
- **Sauvegardes** : Neon garde un historique de restauration ; vérifiez sa durée dans l'offre choisie.
