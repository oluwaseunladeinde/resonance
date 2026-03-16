import { defineConfig } from 'drizzle-kit'
import * as dotenv from 'dotenv'

// Load .env.local so DATABASE_URL is available when running CLI commands
// (drizzle-kit runs outside Next.js, so it can't use Next's env loading)
dotenv.config({ path: '.env.local' })

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set in .env.local')
}

export default defineConfig({
    // Where your schema files live
    schema: './lib/db/schema/index.ts',

    // Where drizzle-kit writes generated SQL migration files
    out: './lib/db/migrations',

    // Neon is standard Postgres
    dialect: 'postgresql',

    dbCredentials: {
        url: process.env.DATABASE_URL,
    },

    // Print every SQL statement drizzle-kit runs — helpful during development
    verbose: true,

    // Drizzle will error if you try to drop a column/table without explicitly
    // confirming — prevents accidental data loss
    strict: true,
})