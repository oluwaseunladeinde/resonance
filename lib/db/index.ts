/**
 * lib/db/index.ts
 * ---------------------------------------------------------------------------
 * Drizzle client wired to Neon's serverless HTTP driver.
 *
 * WHY HTTP ADAPTER (not WebSocket)?
 * - Next.js Server Components / Route Handlers run in a serverless context
 *   where persistent WebSocket connections are not available.
 * - Neon's HTTP driver sends each query as a single HTTPS request —
 *   zero connection overhead, edge-runtime compatible.
 * - For long-running background jobs (e.g. batch call processing), swap
 *   `neon()` for a pooled WebSocket connection via `@neondatabase/serverless`'s
 *   `Pool` class instead.
 *
 * SINGLETON PATTERN
 * Next.js hot-reloads modules in development, which would create a new client
 * on every reload and exhaust connections. We cache the instance on
 * `globalThis` to reuse it across hot reloads.
 */

import { drizzle } from 'drizzle-orm/neon-http'
import { neon } from '@neondatabase/serverless'
import * as schema from '@/lib/db/schema'

if (!process.env.DATABASE_URL) {
    throw new Error(
        'DATABASE_URL is not set. Add it to .env.local — ' +
        'copy the connection string from your Neon dashboard (Settings → Connection String).'
    )
}

// Re-use the client across hot reloads in development
const globalForDb = globalThis as unknown as { db: ReturnType<typeof drizzle> }

const sql = neon(process.env.DATABASE_URL)

export const db = globalForDb.db ?? drizzle(sql, { schema })

if (process.env.NODE_ENV !== 'production') globalForDb.db = db

// Re-export schema so callers can do:
//   import { db, users, candidates } from '@/lib/db'
export * from '@/lib/db/schema'