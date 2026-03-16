import { pgTable, text, timestamp, uuid, jsonb, pgEnum } from 'drizzle-orm/pg-core'
import { users } from './users'

/**
 * jobStatus enum
 * ---------------------------------------------------------------------------
 * active  — accepting new candidates and AI calls
 * paused  — temporarily halted; no new calls placed
 * closed  — role filled or cancelled; archived
 */
export const jobStatusEnum = pgEnum('job_status', ['active', 'paused', 'closed'])

/**
 * ScreeningQuestion — shape stored in the `screening_questions` JSONB column.
 * Keeping this typed here so callers can import it alongside the schema.
 *
 * rubric: plain-English description of what a good answer looks like.
 * weight: 1–5, used by the AI scorer to weight the question's contribution
 *         to the overall candidate score.
 */
export type ScreeningQuestion = {
    id: string   // nanoid / uuid — stable reference for scoring
    order: number
    question: string
    rubric: string
    weight: 1 | 2 | 3 | 4 | 5
}

/**
 * jobs
 * ---------------------------------------------------------------------------
 * One row per open role. Owned by a recruiter (users.id).
 * `screening_questions` is a JSONB array of ScreeningQuestion objects —
 * gives full flexibility to add/reorder questions without schema migrations.
 */
export const jobs = pgTable('jobs', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
        .notNull()
        .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description'),
    department: text('department'),
    location: text('location'),
    screeningQuestions: jsonb('screening_questions')
        .$type<ScreeningQuestion[]>()
        .notNull()
        .default([]),
    status: jobStatusEnum('status').notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export type Job = typeof jobs.$inferSelect
export type NewJob = typeof jobs.$inferInsert