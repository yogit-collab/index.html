# École les Rosiers — Site vitrine trilingue

Site vitrine et espace parents de l'**École les Rosiers**, école maternelle et
primaire trilingue (français / arabe / anglais) à Témara, Maroc.

## Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** + design system maison (composants type shadcn/ui)
- **Prisma** + **PostgreSQL** (en ligne) / **SQLite** (en local)
- **Stockage photos** : Vercel Blob (en ligne) / système de fichiers (en local)
- **NextAuth** (credentials) pour l'espace parents et l'admin
- **next-intl** — trilingue FR / AR / EN, **RTL complet** pour l'arabe

## Démarrage en local

Le schéma est configuré pour **PostgreSQL** (cible en ligne). Pour développer en
local avec SQLite, mettez `provider = "sqlite"` dans `prisma/schema.prisma` et
`DATABASE_URL="file:./dev.db"` dans `.env`.

```bash
npm install
cp .env.example .env        # renseigner NEXTAUTH_SECRET, ADMIN_PASSWORD…
npm run db:push             # crée les tables
npm run db:seed             # compte admin + contenu de démonstration
npm run dev                 # http://localhost:3000
```

## Déploiement en ligne (Vercel)

Le projet est prêt pour Vercel. La création des tables et du compte admin est
**automatique au déploiement** (voir `vercel.json` → `buildCommand`).

1. Créer un compte sur [vercel.com](https://vercel.com) (connexion GitHub).
2. **Add New → Project** → importer ce dépôt.
3. **Storage → Postgres** : créer une base. Copier la connexion **non-poolée**
   dans la variable `DATABASE_URL`.
4. **Storage → Blob** : créer un store (ajoute `BLOB_READ_WRITE_TOKEN`).
5. **Settings → Environment Variables** : ajouter `NEXTAUTH_SECRET`
   (`openssl rand -base64 32`), `NEXTAUTH_URL` (URL du projet), `ADMIN_EMAIL`,
   `ADMIN_PASSWORD`.
6. **Deploy**. Se connecter ensuite sur `/admin` et changer le mot de passe.

> Les photos privées sont stockées dans Vercel Blob avec une URL aléatoire qui
> n'est **jamais** exposée au client : elles restent servies uniquement via
> `/api/media/[id]` après vérification des 3 verrous.

Le site redirige vers `/fr` par défaut. Langues : `/fr`, `/ar`, `/en`.

### Compte admin par défaut

Défini via `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`). Le compte est créé avec
`mustChangePassword = true` : **le mot de passe doit être changé au premier login**.

## Architecture des images — deux zones étanches

| Zone | Emplacement | Accès | Règle |
|------|-------------|-------|-------|
| **Publique** | `public/images/site` | Tout internet | **Aucun visage** d'enfant ou de professeur, jamais |
| **Privée** | `storage/private` (hors `public`) | `/api/media/[id]` | Photos identifiables, servies après vérification |

La zone privée n'est **jamais** exposée en statique ni via `next/image`.

## Les trois verrous de la galerie privée

Aucune photo d'enfant n'est visible tant que l'admin ne l'a pas explicitement
autorisée. Le défaut est toujours « invisible ». `src/lib/gallery-access.ts`
vérifie, **à chaque requête et côté serveur** :

1. **Verrou 1 — le compte** : `User.status = APPROVED` (défaut `PENDING`).
2. **Verrou 2 — l'album** : `Album.status = PUBLISHED` + l'utilisateur fait
   partie de l'audience (classe ou liste nominative).
3. **Verrou 3 — la photo** : `Photo.hidden = false`.

Si **un seul** verrou est fermé, `/api/media/[id]` répond **404** (jamais 403),
pour ne rien révéler de l'existence du fichier. En-têtes `private, no-store`.

## Scripts

| Script | Rôle |
|--------|------|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production (génère Prisma) |
| `npm run db:push` | Applique le schéma Prisma à SQLite |
| `npm run db:seed` | Compte admin + contenu de démo |
| `npm run db:studio` | Prisma Studio |

## Déploiement

Cible : **Vercel**. Pour la production, remplacer SQLite par une base
persistante (Postgres / Turso) et un stockage de fichiers durable pour
`storage/private` (les fichiers locaux ne survivent pas au déploiement serverless).
