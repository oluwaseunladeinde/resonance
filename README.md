# Resonance
 
  **AI-Powered Recruiter Voice Agent**
 
  Resonance automates your entire candidate screening pipeline. Import candidates, and the AI voice agent places the call, runs the interview, scores every answer, and books the next round — fully hands-free.
 
  [![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)](https://nextjs.org)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38BDF8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
  [![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?style=flat-square)](https://clerk.com)
  [![Neon](https://img.shields.io/badge/Database-Neon-00E599?style=flat-square)](https://neon.tech)
  [![Drizzle](https://img.shields.io/badge/ORM-Drizzle-C5F74F?style=flat-square)](https://orm.drizzle.team)

Neon (serverless Postgres) + Drizzle ORM.

---

## 1. Install dependencies

```bash
npm install
# Also needed for the Clerk webhook handler:
npm install svix
```

---

## 2. Create a Neon project

1. Go to [neon.tech](https://neon.tech) and create a new project
2. Open **Settings → Connection String**
3. Copy the **pooled connection string** (includes `?sslmode=require`)

---

## 3. Set up environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in:

```env
DATABASE_URL="postgresql://user:pass@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require"
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxx
CLERK_SECRET_KEY=sk_test_xxxx
CLERK_WEBHOOK_SECRET=whsec_xxxx
```

---

## 4. Generate and run migrations

```bash
# Generate SQL migration files from your schema
npm run db:generate

# Apply migrations to Neon
npm run db:migrate
```

> **`db:push`** — skips migration files, pushes schema directly. Use only in early development.
> **`db:migrate`** — applies versioned SQL files. Use this in production and CI.

---

## 5. Open Drizzle Studio (visual DB browser)

```bash
npm run db:studio
# Opens at https://local.drizzle.studio
```

---

## 6. Connect Clerk webhook

1. Deploy your app (or use [ngrok](https://ngrok.com) for local dev)
2. In **Clerk Dashboard → Webhooks → Add Endpoint**:
   - URL: `https://your-domain.com/api/webhooks/clerk`
   - Events: `user.created`, `user.updated`, `user.deleted`
3. Copy the **Signing Secret** → `CLERK_WEBHOOK_SECRET` in `.env.local`

---

## Schema overview

```
users          ← synced from Clerk via webhook (clerk_id is the link)
  └── jobs     ← job postings per recruiter
        └── candidates   ← imported candidates per job
              └── screenings  ← one per AI call attempt
```

All foreign keys use `ON DELETE CASCADE` — deleting a user removes
all their jobs, candidates, and screening records automatically.

---

## Useful commands

| Command | What it does |
|---|---|
| `npm run db:generate` | Generates new SQL migration from schema changes |
| `npm run db:migrate` | Applies pending migrations to the database |
| `npm run db:push` | Pushes schema directly (dev only, no migration files) |
| `npm run db:studio` | Opens Drizzle Studio visual browser |
| `npm run db:drop` | Drops a migration (use carefully) |