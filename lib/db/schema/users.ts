import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

/**
 * users
 * ---------------------------------------------------------------------------
 * Mirrors Clerk's user — we never store passwords here. The `clerk_id` is the
 * authoritative identity; everything else is denormalized for fast queries
 * (avoids a Clerk API call every time we need the recruiter's name or org).
 *
 * Sync strategy: populate/update via Clerk webhooks (user.created / user.updated).
 */
export const users = pgTable('users', {
    id: uuid('id').primaryKey().defaultRandom(),
    clerkId: text('clerk_id').notNull().unique(),   // Clerk user_id, e.g. "user_2abc…"
    email: text('email').notNull().unique(),
    name: text('name').notNull(),
    orgName: text('org_name'),
    avatarUrl: text('avatar_url'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert