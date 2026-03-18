import { pgTable, text, timestamp, uuid, pgEnum } from 'drizzle-orm/pg-core'
import { jobs } from './jobs'
import { users } from './users'

/**
 * candidateStatus enum
 * ---------------------------------------------------------------------------
 * pending    — imported, call not yet placed
 * calling    — AI agent is currently on a call with this candidate
 * screened   — call completed, awaiting scoring / review
 * scheduled  — passed screening; next-round interview booked
 * rejected   — did not meet threshold or manually dismissed
 * no_answer  — all retry attempts exhausted, no connection made
 */
export const candidateStatusEnum = pgEnum('candidate_status', [
    'pending',
    'calling',
    'screened',
    'scheduled',
    'rejected',
    'no_answer',
])

/**
 * interviewType enum
 * ---------------------------------------------------------------------------
 * Screening  — Initial AI screening call
 * Technical  — Technical assessment round
 * HR / Final — Final HR/cultural fit interview
 */
export const interviewTypeEnum = pgEnum('interview_type', [
    'Screening',
    'Technical',
    'HR / Final',
])

/**
 * candidates
 * ---------------------------------------------------------------------------
 * One row per imported candidate, scoped to a specific job.
 * `userId` is denormalized from the job so queries like
 * "all candidates for recruiter X" don't need a join through jobs.
 *
 * `resumeUrl`  — object-storage URL (e.g. S3 / Vercel Blob)
 * `linkedinUrl` — optional, used by the AI for context during the call
 * `notes`      — free-text recruiter notes, pre-call
 */
export const candidates = pgTable('candidates', {
    id: uuid('id').primaryKey().defaultRandom(),
    jobId: uuid('job_id')
        .notNull()
        .references(() => jobs.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
        .notNull()
        .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    email: text('email').notNull(),
    phone: text('phone'),
    resumeUrl: text('resume_url'),
    linkedinUrl: text('linkedin_url'),
    notes: text('notes'),
    status: candidateStatusEnum('status').notNull().default('pending'),
    interviewType: interviewTypeEnum('interview_type').notNull().default('Screening'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export type Candidate = typeof candidates.$inferSelect
export type NewCandidate = typeof candidates.$inferInsert