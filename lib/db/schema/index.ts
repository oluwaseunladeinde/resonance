/**
 * lib/db/schema/index.ts
 * ---------------------------------------------------------------------------
 * Single import point for all Drizzle table definitions and inferred types.
 *
 * Usage:
 *   import { users, candidates, jobs, screenings } from '@/lib/db/schema'
 *   import type { Candidate, NewCandidate } from '@/lib/db/schema'
 */

export * from './users'
export * from './jobs'
export * from './candidates'
export * from './screenings'
export * from './recruiter_settings'