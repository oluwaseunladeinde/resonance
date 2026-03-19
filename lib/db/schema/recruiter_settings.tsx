import { pgTable, uuid, jsonb, timestamp } from 'drizzle-orm/pg-core'
import { users } from './users'

/**
 * recruiter_settings
 * ---------------------------------------------------------------------------
 * One row per recruiter. All settings live in a single JSONB column for
 * maximum flexibility — adding new settings never requires a migration.
 *
 * The `settings` column is typed as RecruiterSettings (see lib/settings/types.ts).
 * Default values are applied at read-time in getSettings(), not in the DB,
 * so old rows automatically pick up new defaults when fields are added.
 */
export const recruiterSettings = pgTable('recruiter_settings', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
        .notNull()
        .unique()
        .references(() => users.id, { onDelete: 'cascade' }),
    settings: jsonb('settings').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export type RecruiterSettingsRow = typeof recruiterSettings.$inferSelect
export type NewRecruiterSettingsRow = typeof recruiterSettings.$inferInsert