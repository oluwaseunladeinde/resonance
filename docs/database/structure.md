## Architecture Overview

Neon — serverless Postgres, perfect for Next.js 15 (edge-compatible, connection pooling built-in)
Drizzle ORM — type-safe SQL ORM with a schema-first approach, excellent Next.js 15 + TypeScript support

### File Structure
lib/
  db/
    index.ts          ← Drizzle client (Neon HTTP adapter)
    schema/
      index.ts        ← re-exports all schemas
      candidates.ts   ← candidates table
      screenings.ts   ← screening sessions / call records
      jobs.ts         ← job postings
      users.ts        ← recruiter accounts
    migrations/       ← auto-generated SQL migration files
drizzle.config.ts     ← Drizzle Kit config (migration tooling)
.env.local            ← DATABASE_URL (Neon connection string)

### Database Schema
users — recruiter accounts
