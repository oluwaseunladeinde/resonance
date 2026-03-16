import { pgTable, text, timestamp, uuid, integer, jsonb, pgEnum } from 'drizzle-orm/pg-core'
import { candidates } from './candidates'
import { jobs } from './jobs'

/**
 * screeningStatus enum
 * ---------------------------------------------------------------------------
 * initiated   — call placed by the AI agent, ringing
 * in_progress — candidate picked up, call is live
 * completed   — call ended normally, transcript + score available
 * no_answer   — candidate did not pick up (this attempt)
 * failed      — technical error during the call
 */
export const screeningStatusEnum = pgEnum('screening_status', [
    'initiated',
    'in_progress',
    'completed',
    'no_answer',
    'failed',
])

/**
 * TranscriptEntry — one turn in the conversation.
 * `speaker` is either "ai" or "candidate".
 * `timestamp` is seconds from call start.
 */
export type TranscriptEntry = {
    speaker: 'ai' | 'candidate'
    text: string
    timestamp: number
}

/**
 * QuestionScore — per-question breakdown stored inside score_breakdown JSONB.
 * `questionId` references ScreeningQuestion.id from the jobs table.
 */
export type QuestionScore = {
    questionId: string
    question: string
    score: number   // 0–100
    rationale: string   // AI explanation for the score
}

/**
 * screenings
 * ---------------------------------------------------------------------------
 * One row per call attempt. A candidate may have multiple rows if retries
 * are needed (no_answer → retry next day). Only one should ever reach
 * `completed` status.
 *
 * `score`              — 0-100 weighted composite across all questions
 * `scoreBreakdown`     — per-question scores for recruiter review
 * `transcript`         — full conversation, speaker-labelled
 * `recordingUrl`       — hosted audio URL (e.g. Twilio recording)
 * `interviewScheduledAt` — populated when the AI books the next round
 * `attemptNumber`      — 1-indexed; increments on each retry
 */
export const screenings = pgTable('screenings', {
    id: uuid('id').primaryKey().defaultRandom(),
    candidateId: uuid('candidate_id')
        .notNull()
        .references(() => candidates.id, { onDelete: 'cascade' }),
    jobId: uuid('job_id')
        .notNull()
        .references(() => jobs.id, { onDelete: 'cascade' }),
    status: screeningStatusEnum('status').notNull().default('initiated'),
    attemptNumber: integer('attempt_number').notNull().default(1),
    callDurationSecs: integer('call_duration_secs'),
    transcript: jsonb('transcript')
        .$type<TranscriptEntry[]>()
        .default([]),
    score: integer('score'),                       // 0–100
    scoreBreakdown: jsonb('score_breakdown')
        .$type<QuestionScore[]>()
        .default([]),
    recordingUrl: text('recording_url'),
    interviewScheduledAt: timestamp('interview_scheduled_at', { withTimezone: true }),
    scheduledMeetingUrl: text('scheduled_meeting_url'),         // Calendar/Meet link
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export type Screening = typeof screenings.$inferSelect
export type NewScreening = typeof screenings.$inferInsert