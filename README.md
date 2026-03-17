<div align="center">

# Resonance

### AI-Powered Recruiter Voice Agent

Resonance automates your candidate screening pipeline end-to-end. Import a candidate list and the AI voice agent places the call, conducts a structured interview, scores every answer against your rubric, and books the next round in your calendar — fully hands-free.

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?style=flat-square)](https://clerk.com)
[![Neon](https://img.shields.io/badge/DB-Neon%20Postgres-00E599?style=flat-square)](https://neon.tech)
[![Drizzle](https://img.shields.io/badge/ORM-Drizzle-C5F74F?style=flat-square)](https://orm.drizzle.team)

</div>

---

## Table of Contents

1. [Overview](#overview)
2. [Feature Status](#feature-status)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Getting Started](#getting-started)
   - [Prerequisites](#prerequisites)
   - [Installation](#installation)
   - [Environment Variables](#environment-variables)
   - [Database Setup](#database-setup)
   - [Clerk Setup](#clerk-setup)
   - [Running Locally](#running-locally)
6. [Architecture](#architecture)
   - [App Structure & Route Groups](#app-structure--route-groups)
   - [Authentication Flow](#authentication-flow)
   - [User Sync Strategy](#user-sync-strategy)
   - [Database Schema](#database-schema)
   - [Route Map](#route-map)
   - [Middleware & Route Protection](#middleware--route-protection)
7. [Styling System](#styling-system)
8. [Key Engineering Decisions](#key-engineering-decisions)
9. [Available Scripts](#available-scripts)
10. [Troubleshooting](#troubleshooting)
11. [Roadmap](#roadmap)

---

## Overview

Resonance is a B2B SaaS recruiting platform built on Next.js 15 App Router. The codebase currently delivers:

- A **public marketing landing page** with hero, features, pricing, testimonials, and FAQ
- A **Clerk-powered authentication system** with sign-in, sign-up, and session management
- A **protected recruiter dashboard** with a responsive, collapsible sidebar layout
- A **PostgreSQL database layer** (Neon) managed with Drizzle ORM, with a complete schema for the full recruiting pipeline
- An **auth-aware navbar** that switches between sign-in/sign-up CTAs and a dashboard link depending on session state
- A **dual user-sync mechanism** via Clerk webhooks and a Server Action fallback that ensures the database is always in sync with Clerk

The AI voice agent itself (call placement, transcription, scoring) is the next phase of development. The schema, route structure, and dashboard shell are fully in place and ready for those features to be built on top of.

---

## Feature Status

| Feature | Status |
|---|---|
| Marketing landing page (hero, features, pricing, FAQ) | ✅ Complete |
| Public navbar — auth-aware CTA (signed in / signed out) | ✅ Complete |
| Clerk authentication — email/password, OAuth, magic link | ✅ Complete |
| Sign-in and sign-up pages (Clerk hosted widgets, custom themed) | ✅ Complete |
| Protected dashboard with collapsible shadcn sidebar | ✅ Complete |
| Sidebar — logo links back to landing page | ✅ Complete |
| Sidebar — user footer with profile dropdown | ✅ Complete |
| Dashboard home — stats cards and recent activity feed | ✅ Complete |
| Clerk webhook handler — user.created / updated / deleted | ✅ Complete |
| `syncUser()` Server Action — idempotent fallback sync | ✅ Complete |
| Neon + Drizzle schema — users, jobs, candidates, screenings | ✅ Complete |
| Drizzle Kit migrations + Studio | ✅ Complete |
| Jobs management (CRUD, screening question builder) | 🔜 Planned |
| Candidate import (CSV, ATS integration) | 🔜 Planned |
| AI voice agent — outbound call placement | 🔜 Planned |
| Real-time call transcription | 🔜 Planned |
| AI candidate scoring engine | 🔜 Planned |
| Interview auto-scheduling (Google Calendar / Calendly) | 🔜 Planned |
| Analytics & pipeline metrics | 🔜 Planned |
| Billing & subscription management (Stripe) | 🔜 Planned |

---

## Tech Stack

### Framework & Language

| Technology | Version | Role |
|---|---|---|
| [Next.js](https://nextjs.org) | 15 | Full-stack framework — App Router, Server Components, Server Actions, Route Handlers |
| [React](https://react.dev) | 19 | UI library |
| [TypeScript](https://typescriptlang.org) | 5 | Type safety throughout — strict mode enabled |

### Styling

| Technology | Version | Role |
|---|---|---|
| [Tailwind CSS](https://tailwindcss.com) | v4 | Utility-first CSS — config lives entirely in `globals.css` via `@theme {}` |
| [@tailwindcss/postcss](https://tailwindcss.com) | v4 | PostCSS plugin replacing the old `tailwindcss` + `autoprefixer` combo |
| [tw-animate-css](https://github.com/brandonmcconnell/tw-animate-css) | Latest | Animation utilities used by shadcn/ui components |

### UI Components

| Technology | Role |
|---|---|
| [shadcn/ui](https://ui.shadcn.com) | Component library — Radix primitives with custom theming. Components are copied into `components/ui/` and owned by the project. |
| [Radix UI](https://radix-ui.com) | Headless primitives: `@radix-ui/react-avatar`, `dropdown-menu`, `dialog`, `separator`, `slot`, `tooltip` |
| [Lucide React](https://lucide.dev) | Icon library — used throughout dashboard and landing page |
| [class-variance-authority](https://cva.style) | Variant-based component styling for shadcn components |
| [tailwind-merge](https://github.com/dcastil/tailwind-merge) + [clsx](https://github.com/lukeed/clsx) | Conditional className merging via the `cn()` helper in `lib/utils.ts` |

### Authentication

| Technology | Version | Role |
|---|---|---|
| [@clerk/nextjs](https://clerk.com) | v6 | Complete authentication — session management, hosted UI, middleware, Server/Client hooks |
| [svix](https://svix.com) | v1 | Webhook signature verification for Clerk events |

### Database

| Technology | Role |
|---|---|
| [Neon](https://neon.tech) | Serverless Postgres — HTTP adapter, edge-compatible, free tier available |
| [Drizzle ORM](https://orm.drizzle.team) | Type-safe SQL ORM — schema-first, generates inferred TypeScript types from table definitions |
| [Drizzle Kit](https://orm.drizzle.team/kit-docs/overview) | CLI for generating and running migrations, and opening Drizzle Studio |
| [@neondatabase/serverless](https://github.com/neondatabase/serverless) | Neon's HTTP driver — sends each query as an HTTPS request, no persistent connection needed |

### Fonts

| Font | Usage | Loaded via |
|---|---|---|
| [Inter](https://rsms.me/inter) | Primary typeface — all headings and body text | `next/font/google` |
| [DM Mono](https://fonts.google.com/specimen/DM+Mono) | Monospace — labels, badges, code-like UI elements | `next/font/google` |

---

## Project Structure

```
resonance/
│
├── app/
│   ├── (auth)/                              # Route group — auth pages share a centered layout
│   │   ├── layout.tsx                       # Auth layout: gradient bg, logo, centered card
│   │   ├── sign-in/
│   │   │   └── [[...sign-in]]/
│   │   │       └── page.tsx                 # Clerk <SignIn /> widget, purple/white themed
│   │   └── sign-up/
│   │       └── [[...sign-up]]/
│   │           └── page.tsx                 # Clerk <SignUp /> widget, purple/white themed
│   │
│   ├── (dashboard)/                         # Route group — protected pages share sidebar layout
│   │   ├── layout.tsx                       # SidebarProvider + AppSidebar + SidebarInset + top bar
│   │   └── dashboard/
│   │       └── page.tsx                     # Home overview: gradient banner, stats, recent activity
│   │
│   ├── api/
│   │   └── webhooks/
│   │       └── clerk/
│   │           └── route.ts                 # POST handler: syncs Clerk user events to the database
│   │
│   ├── globals.css                          # Tailwind v4 @theme{} tokens, base styles, @utility classes
│   ├── layout.tsx                           # Root layout: ClerkProvider, next/font, metadata
│   └── page.tsx                             # Public landing page (marketing)
│
├── components/
│   ├── dashboard/
│   │   ├── app-sidebar.tsx                  # Full sidebar: logo link, nav, upgrade CTA, user footer
│   │   ├── sidebar-nav.tsx                  # Client component — usePathname() active route detection
│   │   └── sidebar-user-footer.tsx          # Avatar + DropdownMenu (profile, settings, sign out)
│   │
│   ├── icons/
│   │   └── resonance-logo.tsx               # Custom SVG waveform logo (5-bar audio waveform mark)
│   │
│   ├── ui/                                  # shadcn/ui primitives — owned and customised by this project
│   │   ├── avatar.tsx
│   │   ├── button.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── input.tsx
│   │   ├── separator.tsx
│   │   ├── sheet.tsx
│   │   ├── sidebar.tsx                      # Full shadcn sidebar — Tailwind v4 CSS var() fix applied
│   │   ├── skeleton.tsx
│   │   └── tooltip.tsx
│   │
│   ├── HeroVisual.tsx                       # Animated live-call card used in the landing page hero
│   ├── Navbar.tsx                           # Public navbar — auth-aware (useAuth), logo, mobile menu
│   └── PricingCard.tsx                      # Pricing tier card (Starter / Pro / Enterprise)
│
├── hooks/
│   └── use-mobile.ts                        # SSR-safe mobile breakpoint hook (returns false on server)
│
├── lib/
│   ├── actions/
│   │   └── sync-user.ts                     # Server Action — idempotent upsert of Clerk user to DB
│   │
│   ├── db/
│   │   ├── index.ts                         # Drizzle client singleton (Neon HTTP adapter)
│   │   ├── migrations/                      # Auto-generated SQL files (created by drizzle-kit generate)
│   │   └── schema/
│   │       ├── index.ts                     # Re-exports all tables and types
│   │       ├── users.ts                     # users table
│   │       ├── jobs.ts                      # jobs table + jobStatus enum + ScreeningQuestion type
│   │       ├── candidates.ts                # candidates table + candidateStatus enum
│   │       └── screenings.ts                # screenings table + TranscriptEntry + QuestionScore types
│   │
│   └── utils.ts                             # cn() helper (tailwind-merge + clsx)
│
├── middleware.ts                             # Clerk route protection — public vs protected routes
├── drizzle.config.ts                        # Drizzle Kit config (schema path, migrations path, dialect)
├── .env.local.example                       # Template for all required environment variables
├── package.json
├── tailwind.config.ts                       # Minimal — all theme config lives in globals.css
├── tsconfig.json
└── postcss.config.js
```

---

## Getting Started

### Prerequisites

- **Node.js** 18.17 or later (`node --version`)
- **npm** 9+ (or pnpm / yarn)
- A free [Neon](https://neon.tech) account
- A free [Clerk](https://clerk.com) account

---

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/resonance.git
cd resonance

# Install all dependencies
npm install

# Install the webhook verification library (if not already in package.json)
npm install svix
```

---

### Environment Variables

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in each value:

```env
# ── Neon Database ──────────────────────────────────────────────────────────────
# Neon Dashboard → Your Project → Connection Details → Connection string
# Use the "Pooled connection" string — it includes ?sslmode=require
DATABASE_URL="postgresql://user:password@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require"

# ── Clerk Authentication ───────────────────────────────────────────────────────
# Clerk Dashboard → API Keys
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxx
CLERK_SECRET_KEY=sk_test_xxxx

# Redirect paths — must match the ClerkProvider props in app/layout.tsx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_OUT_URL=/

# Webhook secret — Clerk Dashboard → Webhooks → your endpoint → Signing Secret
CLERK_WEBHOOK_SECRET=whsec_xxxx

# ── App ───────────────────────────────────────────────────────────────────────
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

### Database Setup

```bash
# 1. Generate SQL migration files from the Drizzle schema
npm run db:generate

# 2. Apply all pending migrations to your Neon database
npm run db:migrate

# 3. (Optional) Open Drizzle Studio to browse and edit data visually
npm run db:studio
# → Opens at https://local.drizzle.studio
```

> **`db:push` vs `db:migrate`**
>
> `db:push` pushes your schema directly to the database without creating migration files — useful for rapid iteration in early development. `db:migrate` applies versioned SQL files that can be committed, reviewed, and replicated across environments. Always use `db:migrate` for staging and production.

---

### Clerk Setup

**1. Set redirect paths**

In [Clerk Dashboard](https://dashboard.clerk.com) → **Configure → Paths**, set:

| Path | Value |
|---|---|
| Sign-in URL | `/sign-in` |
| Sign-up URL | `/sign-up` |
| After sign-in | `/dashboard` |
| After sign-up | `/dashboard` |
| After sign-out | `/` |

These must match the `NEXT_PUBLIC_CLERK_*` env vars and the `ClerkProvider` props in `app/layout.tsx`.

**2. Register the webhook endpoint**

In Clerk Dashboard → **Webhooks → Add Endpoint**:

| Field | Value |
|---|---|
| Endpoint URL | `https://your-domain.com/api/webhooks/clerk` |
| Events | `user.created`, `user.updated`, `user.deleted` |

Copy the **Signing Secret** from the endpoint page into `CLERK_WEBHOOK_SECRET` in `.env.local`.

> **For local development**, webhooks cannot reach `localhost`. Expose your dev server using [ngrok](https://ngrok.com):
> ```bash
> ngrok http 3000
> # Register the generated https://xxxx.ngrok.io URL as the webhook endpoint
> ```
> Without this, new sign-ups still work (the `syncUser()` fallback handles DB insertion on the first dashboard load), but `user.updated` and `user.deleted` events will not sync until you set up the webhook.

**3. (Optional) Enable OAuth providers**

In Clerk Dashboard → **Configure → Social connections**, enable Google, GitHub, or any other provider. They will automatically appear on the sign-in and sign-up pages — no code changes required.

---

### Running Locally

```bash
npm run dev
# → http://localhost:3000
```

| URL | Description |
|---|---|
| `http://localhost:3000` | Public landing page |
| `http://localhost:3000/sign-in` | Sign in |
| `http://localhost:3000/sign-up` | Sign up |
| `http://localhost:3000/dashboard` | Dashboard (requires auth) |
| `https://local.drizzle.studio` | Drizzle Studio (run `npm run db:studio` first) |

---

## Architecture

### App Structure & Route Groups

Next.js 15 App Router route groups (the `(auth)` and `(dashboard)` folders in parentheses) allow different pages to share layouts without affecting the URL. This means:

- `/sign-in` and `/sign-up` use the centered auth layout with a logo above the Clerk widget
- `/dashboard` and all future `/dashboard/*` routes use the sidebar layout
- `/` (the landing page) and the root `layout.tsx` are completely independent of both

```
Root layout (app/layout.tsx)
  ClerkProvider + fonts
  │
  ├── /                     → page.tsx          (no sub-layout)
  ├── /sign-in              → (auth)/layout.tsx → sign-in page
  ├── /sign-up              → (auth)/layout.tsx → sign-up page
  └── /dashboard            → (dashboard)/layout.tsx → dashboard pages
```

---

### Authentication Flow

Resonance uses Clerk v6 with `clerkMiddleware()` and the `createRouteMatcher` API.

**On every request**, middleware checks whether the route is public:
- Public routes (`/`, `/sign-in`, `/sign-up`, `/api/webhooks/clerk`) — pass through
- All other routes — `auth.protect()` is called, which redirects to `/sign-in` if no valid session exists

**After sign-in or sign-up**, Clerk redirects to `/dashboard`. The `(dashboard)/layout.tsx` server component then:
1. Calls `auth()` to verify the session server-side
2. Calls `syncUser()` to ensure the user exists in the database
3. Reads the `sidebar_state` cookie to restore the user's last sidebar state
4. Renders the full sidebar layout and passes user data to child components

---

### User Sync Strategy

User data in Clerk and the application database are kept in sync via two complementary mechanisms:

```
User signs up / first OAuth login
          │
          ├─── PRIMARY: Clerk Webhook
          │    └─ Clerk fires POST /api/webhooks/clerk
          │         ├─ Signature verified with svix
          │         ├─ user.created  → INSERT into users (onConflictDoNothing)
          │         ├─ user.updated  → UPDATE users SET email, name, avatar
          │         └─ user.deleted  → DELETE users (cascades to all related data)
          │
          └─── FALLBACK: syncUser() Server Action
               └─ Runs in (dashboard)/layout.tsx on every dashboard load
                    ├─ SELECT * FROM users WHERE clerk_id = $userId
                    ├─ Row exists → return it immediately (no DB write)
                    └─ Row missing → INSERT now using currentUser() from Clerk
```

**Why the fallback is necessary:** Webhook delivery is asynchronous and can take several seconds. OAuth sign-ups in particular can redirect the user to `/dashboard` before Clerk's `user.created` event has fired. The `syncUser()` action is idempotent (uses `onConflictDoNothing`) so it is safe to call on every dashboard load at zero cost when the user already exists.

---

### Database Schema

All tables use UUID primary keys. All foreign keys are set to `ON DELETE CASCADE` — deleting a user record automatically removes all their jobs, candidates, and screening records.

```
users
  id            uuid        PK, default random
  clerk_id      text        UNIQUE — the Clerk user_id (auth link)
  email         text        UNIQUE NOT NULL
  name          text
  org_name      text
  avatar_url    text
  created_at    timestamptz NOT NULL DEFAULT now()
  updated_at    timestamptz NOT NULL DEFAULT now()
      │
      └─── jobs (user_id FK → users.id CASCADE)
             id                   uuid        PK
             user_id              uuid        FK → users
             title                text        NOT NULL
             description          text
             department           text
             location             text
             screening_questions  jsonb       ScreeningQuestion[]  DEFAULT []
             status               job_status  enum (active|paused|closed)  DEFAULT active
             created_at           timestamptz
             updated_at           timestamptz
               │
               └─── candidates (job_id FK → jobs.id CASCADE, user_id FK → users.id CASCADE)
                      id           uuid             PK
                      job_id       uuid             FK → jobs
                      user_id      uuid             FK → users  (denormalized for query performance)
                      name         text             NOT NULL
                      email        text             NOT NULL
                      phone        text
                      resume_url   text
                      linkedin_url text
                      notes        text
                      status       candidate_status enum (pending|calling|screened|
                                                         scheduled|rejected|no_answer)
                      created_at   timestamptz
                      updated_at   timestamptz
                        │
                        └─── screenings (candidate_id FK → candidates.id CASCADE)
                               id                     uuid             PK
                               candidate_id           uuid             FK → candidates
                               job_id                 uuid             FK → jobs
                               status                 screening_status enum (initiated|in_progress|
                                                                            completed|no_answer|failed)
                               attempt_number         integer          DEFAULT 1
                               call_duration_secs     integer
                               transcript             jsonb            TranscriptEntry[]
                               score                  integer          0–100 composite
                               score_breakdown        jsonb            QuestionScore[]
                               recording_url          text
                               interview_scheduled_at timestamptz
                               scheduled_meeting_url  text
                               created_at             timestamptz
                               updated_at             timestamptz
```

**JSONB column types:**

- `jobs.screening_questions` → `ScreeningQuestion[]` (`{ id, order, question, rubric, weight }`) — stored as JSONB so question sets can be modified without schema migrations
- `screenings.transcript` → `TranscriptEntry[]` (`{ speaker: 'ai' | 'candidate', text, timestamp }`) — full conversation stored as a single column; append-only, never queried field-by-field
- `screenings.score_breakdown` → `QuestionScore[]` (`{ questionId, question, score, rationale }`) — per-question AI scoring breakdown alongside the 0–100 composite score

---

### Route Map

```
/                                Public landing page
/sign-in                         Clerk sign-in (catch-all segment handles multi-step)
/sign-up                         Clerk sign-up (catch-all segment handles multi-step)

/dashboard                  🔒   Home — stats, recent activity
/dashboard/jobs             🔒   Job listings                           (planned)
/dashboard/jobs/new         🔒   Create job + screening questions       (planned)
/dashboard/candidates       🔒   Candidate pipeline view                (planned)
/dashboard/candidates/import 🔒  Import via CSV or ATS                  (planned)
/dashboard/schedules        🔒   Scheduled interviews                   (planned)
/dashboard/settings         🔒   Account settings                       (planned)
/dashboard/profile          🔒   User profile                           (planned)
/dashboard/billing          🔒   Billing & subscription                 (planned)
/dashboard/upgrade          🔒   Upgrade plan                           (planned)
/dashboard/analytics        🔒   Pipeline analytics                     (planned)

/api/webhooks/clerk              Clerk event webhook (public, signature-verified)
```

🔒 Protected by `clerkMiddleware` — unauthenticated requests redirect to `/sign-in`.

---

### Middleware & Route Protection

`middleware.ts` uses the Clerk v6 API (`clerkMiddleware` + `createRouteMatcher`).

```typescript
// Public routes — no authentication required
const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/webhooks/clerk(.*)',   // must never be gated
])

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect()      // → redirects to /sign-in if no session
  }
})
```

The middleware matcher pattern excludes Next.js internals (`_next`) and all static files so the authentication check only runs on actual application routes.

---

## Styling System

Resonance uses **Tailwind CSS v4** with a CSS-first configuration approach. There is no `tailwind.config.ts` design token configuration — all theme tokens are defined directly in `app/globals.css` using the `@theme {}` block.

### Key differences from Tailwind v3

| Concern | Tailwind v3 | Tailwind v4 |
|---|---|---|
| Theme config | `tailwind.config.ts` → `theme.extend` | `@theme {}` block in CSS |
| Directives | `@tailwind base/components/utilities` | `@import 'tailwindcss'` |
| Custom utilities | `@layer utilities { .class {} }` | `@utility class-name {}` |
| CSS variable values | `w-[--my-var]` (auto-wrapped) | `w-[var(--my-var)]` (explicit) |
| PostCSS plugin | `tailwindcss` + `autoprefixer` | `@tailwindcss/postcss` only |

> **Critical note on CSS variables:** In Tailwind v4, arbitrary CSS variable references in bracket notation require explicit `var()` wrapping. `w-[--sidebar-width]` generates `width: --sidebar-width` (invalid, resolves to 0) while `w-[var(--sidebar-width)]` generates `width: var(--sidebar-width)` (correct). This was the root cause of the sidebar layout overlap bug and has been fixed throughout `components/ui/sidebar.tsx`.

### Color palette

The app uses a purple/indigo brand palette defined as CSS custom properties in `:root`:

| Token | Value | Usage |
|---|---|---|
| `--brand` | `#6C47FF` | Primary purple — buttons, active states, links |
| `--indigo` | `#4F46E5` | Gradient end colour |
| `--violet` | `#7C3AED` | Gradient start colour |
| `--background` | `#F3F4F6` | Page background (light grey) |
| `--card` | `#FFFFFF` | Card backgrounds |
| `--border` | `#E5E7EB` | Dividers and borders |
| `--foreground` | `#111827` | Primary text |
| `--muted-foreground` | `#6B7280` | Secondary text |

### Sidebar tokens

The shadcn sidebar component reads from dedicated CSS custom properties:

```css
--sidebar:                    #FFFFFF   /* sidebar background */
--sidebar-foreground:         #374151   /* sidebar text */
--sidebar-primary:            #6C47FF   /* active item colour */
--sidebar-accent:             #F3F4F6   /* hover background */
--sidebar-border:             #E5E7EB   /* sidebar border and dividers */
```

---

## Key Engineering Decisions

**Tailwind v4 CSS variable syntax fix**
The shadcn sidebar component was written for Tailwind v3 where `w-[--sidebar-width]` was automatically wrapped in `var()`. In v4 this is no longer the case — the raw `--sidebar-width` is emitted as the width value, which browsers ignore, making every sidebar width compute to zero. The sidebar's transparent spacer element (which reserves horizontal space for `SidebarInset` to sit next to) had zero width, causing the fixed-position sidebar panel to overlap the content area. Fixed by replacing all `[--sidebar-*]` references with `[var(--sidebar-*)]` throughout `components/ui/sidebar.tsx`.

**Neon HTTP adapter instead of WebSocket pool**
The Drizzle client uses `drizzle-orm/neon-http` with Neon's `neon()` HTTP function rather than the `Pool`-based WebSocket adapter. Next.js Server Components and Route Handlers run in serverless function contexts where long-lived TCP connections are not available. The HTTP adapter sends each query as a single HTTPS POST and is natively compatible with the Edge Runtime and all serverless deployments.

**Singleton Drizzle client across hot reloads**
The db client is cached on `globalThis` in development:
```typescript
const globalForDb = globalThis as unknown as { db: ReturnType<typeof drizzle> }
export const db = globalForDb.db ?? drizzle(sql, { schema })
if (process.env.NODE_ENV !== 'production') globalForDb.db = db
```
Without this, Next.js hot module replacement would create a new client on every file save, quickly exhausting Neon's connection limit of ~10 concurrent connections on the free tier.

**`screening_questions` stored as JSONB**
Screening questions are stored as a typed JSONB array on the `jobs` table rather than in a separate normalised table. Question sets are always read and written together (never queried individually), frequently reordered, and vary significantly between roles. JSONB avoids a join and makes the schema forward-compatible with branching logic and rubric changes without migrations.

**`useIsMobile` returns `false` during SSR**
The hook uses `React.useState<boolean | undefined>(undefined)` and returns `isMobile ?? false`. This ensures the server always renders as if the viewport is desktop-wide (sidebar expanded), which matches the client's initial paint on desktop. Without this, React would see a mismatch between the server-rendered HTML and what the client renders on a mobile device, throwing a hydration warning.

**Cookie-based sidebar state read server-side**
The `(dashboard)/layout.tsx` reads the `sidebar_state` cookie using Next.js `cookies()` before rendering and passes the correct `defaultOpen` value to `SidebarProvider`. Without this, the server always renders the sidebar as expanded while the client might restore a collapsed state from the cookie — producing a visible layout shift and a React hydration mismatch.

**Dual user sync (webhook + Server Action)**
Clerk webhooks are the primary sync mechanism but have inherent delivery latency — particularly for OAuth flows where the browser redirect and the webhook delivery race against each other. The `syncUser()` Server Action is a safe, idempotent fallback that runs on every dashboard layout render. It uses `SELECT` before `INSERT` and `onConflictDoNothing()` to ensure zero duplicate writes and negligible overhead for returning users.

**Auth-aware Navbar with `useAuth()`**
The landing page Navbar uses Clerk's `useAuth()` client hook to read `isSignedIn` and `isLoaded`. While `isLoaded` is false (Clerk still resolving the session), a pulsing skeleton placeholder prevents layout shift. Once resolved, authenticated users see a "Go to Dashboard" button and unauthenticated users see "Sign in" + "Start free trial". This prevents the jarring experience of briefly showing auth buttons to a user who is already logged in.

---

## Available Scripts

```bash
# ── Development ────────────────────────────────────────────────────────────────
npm run dev              # Start dev server with hot reload → http://localhost:3000

# ── Production ────────────────────────────────────────────────────────────────
npm run build            # Type-check and build for production
npm run start            # Start the production server (requires npm run build first)

# ── Code Quality ──────────────────────────────────────────────────────────────
npm run lint             # Run ESLint across the project

# ── Database ──────────────────────────────────────────────────────────────────
npm run db:generate      # Diff schema against last migration and generate new SQL file
npm run db:migrate       # Apply all pending migrations to the database
npm run db:push          # Push schema directly without creating a migration file (dev only)
npm run db:studio        # Open Drizzle Studio visual browser → https://local.drizzle.studio
npm run db:drop          # Interactively drop a migration (use with caution)
```

---

## Troubleshooting

### Sidebar overlaps the main content

**Cause:** Tailwind v4 does not auto-wrap CSS variable references in `var()`. Any `w-[--sidebar-width]` class generates `width: --sidebar-width` (invalid), which resolves to zero. The transparent spacer element that reserves horizontal space for `SidebarInset` has no width, so the fixed-position sidebar panel sits on top of the content.

**Fix:** All references in `components/ui/sidebar.tsx` have been updated to `w-[var(--sidebar-width)]`. If you upgrade the shadcn sidebar component via the CLI, re-apply this fix.

---

### `Module not found: Can't resolve 'radix-ui'`

**Cause:** Recent versions of the shadcn/ui CLI generate imports from the unified `radix-ui` monorepo package. This project uses the older scoped `@radix-ui/react-*` packages.

**Fix (Option A — recommended):** Install the monorepo package, which resolves all components at once:
```bash
npm install radix-ui
```

**Fix (Option B):** Update the import in the affected component:
```diff
- import { X } from 'radix-ui'
+ import * as X from '@radix-ui/react-x'
```

---

### Deprecation warnings during `npm install`

```
npm warn deprecated @esbuild-kit/esm-loader@2.6.5
npm warn deprecated @esbuild-kit/core-utils@3.3.2
```

These warnings come from `drizzle-kit`'s internal dependency tree and are entirely harmless. They only affect the CLI tooling (migrations, Studio) — never the application runtime or production bundle. Do not run `npm audit fix --force` as it makes breaking version changes that will break Next.js 15 / React 19 compatibility.

---

### Webhook not firing locally

The Clerk webhook cannot deliver to `localhost`. Use ngrok to expose your dev server:

```bash
# Install ngrok (https://ngrok.com) then:
ngrok http 3000

# Register https://xxxx.ngrok.io/api/webhooks/clerk in the Clerk dashboard
# Update CLERK_WEBHOOK_SECRET in .env.local with the new signing secret
```

Without the webhook, `user.updated` and `user.deleted` events will not sync. New sign-ups still work because `syncUser()` inserts the user on first dashboard load.

---

### Hydration mismatch on the dashboard

**Most likely cause:** The `sidebar_state` cookie value does not match the `defaultOpen` prop passed to `SidebarProvider`. Check that `SIDEBAR_COOKIE_NAME` in `(dashboard)/layout.tsx` matches the constant in `components/ui/sidebar.tsx` (both should be `'sidebar_state'`).

**Secondary cause:** Any `Math.random()` or `Date.now()` call inside a React component render. These were removed from `HeroVisual.tsx` and `SidebarMenuSkeleton` — if you see this error after adding new components, check for impure function calls in the render path.

---

## Roadmap

The database schema, authentication, route structure, and dashboard shell are production-ready. The following features are the next build phases in priority order:

### Phase 2 — Core Recruiting Features
- [ ] **Job management** — create/edit jobs, configure screening question sets with rubrics and weightings
- [ ] **Candidate import** — CSV upload with column mapping, manual entry form
- [ ] **ATS integration** — webhook receivers for Greenhouse, Lever, Ashby

### Phase 3 — AI Voice Agent
- [ ] **Outbound call placement** — integrate Vapi / Bland AI / Retell AI
- [ ] **Live transcript streaming** — WebSocket-based real-time transcript updates in the dashboard
- [ ] **Retry logic** — auto-retry on no-answer with configurable schedule
- [ ] **Call recording** — store and play back call audio

### Phase 4 — Scoring & Scheduling
- [ ] **AI scoring engine** — LLM-based evaluation against the job's question rubric
- [ ] **Interview auto-scheduling** — Google Calendar and Calendly API integration
- [ ] **Candidate status automation** — move candidates through pipeline stages based on scores

### Phase 5 — Analytics & Billing
- [ ] **Analytics dashboard** — call volume, screening rate, pipeline funnel, time-to-hire charts
- [ ] **Billing** — Clerk subscription management + Stripe for payment processing
- [ ] **Usage metering** — track calls per plan tier, enforce limits

---

<div align="center">
  <p>Built with Next.js · Clerk · Neon · Drizzle · Tailwind CSS v4</p>
</div>