/**
 * app/api/interview/[id]/complete/route.ts
 * ---------------------------------------------------------------------------
 * Called by the client when an interview session ends.
 *
 * Flow:
 *  1. Parse + validate request body
 *  2. Verify the screening row exists, resolve recruiter via candidate → job → user
 *  3. Load recruiter settings — use custom AI prompt + tone if configured
 *  4. Call Claude to generate structured InterviewSummary
 *  5. Persist transcript + score + summary → screenings table
 *  6. Flip candidate status → 'screened'
 */

import { NextRequest, NextResponse } from 'next/server'
import { db, screenings, candidates, jobs } from '@/lib/db'
import { eq } from 'drizzle-orm'
import { generateInterviewSummary } from '@/lib/interview/generate-summary'
import { getSettings } from '@/lib/settings/service'
import type { InterviewSummary } from '@/lib/interview/types'

type TranscriptTurn = { speaker: 'ai' | 'candidate'; text: string }

type CompleteBody = {
  transcript: TranscriptTurn[]
  callDurationSecs: number
  candidateName: string
  jobTitle: string
  jobDescription: string | null
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id: screeningId } = await context.params

  // ── 1. Parse body ─────────────────────────────────────────────────────────
  let body: CompleteBody
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { transcript, callDurationSecs, candidateName, jobTitle, jobDescription } = body

  if (!Array.isArray(transcript) || transcript.length === 0) {
    return NextResponse.json({ error: 'transcript is required' }, { status: 400 })
  }

  // ── 2. Verify screening + resolve recruiter userId ───────────────────────
  const screeningRow = await db
    .select({
      id: screenings.id,
      candidateId: screenings.candidateId,
      jobId: screenings.jobId,
    })
    .from(screenings)
    .where(eq(screenings.id, screeningId))
    .limit(1)

  if (screeningRow.length === 0) {
    return NextResponse.json({ error: 'Screening not found' }, { status: 404 })
  }

  const { candidateId, jobId } = screeningRow[0]

  // Resolve the recruiter's userId from the job row so we can load their settings
  const jobRow = await db
    .select({ userId: jobs.userId })
    .from(jobs)
    .where(eq(jobs.id, jobId))
    .limit(1)

  const recruiterUserId = jobRow[0]?.userId ?? null

  // ── 3. Load recruiter settings ────────────────────────────────────────────
  let customSystemPrompt: string | undefined
  let interviewTone: string | undefined

  if (recruiterUserId) {
    try {
      const settings = await getSettings(recruiterUserId)
      // Use the specific screening prompt if set, otherwise fall back to custom system prompt
      customSystemPrompt =
        settings.aiPrompt.screeningPrompt?.trim() ||
        settings.aiPrompt.customSystemPrompt?.trim() ||
        undefined
      interviewTone = settings.aiPrompt.interviewTone
    } catch {
      // Non-fatal — fall back to defaults if settings can't be loaded
    }
  }

  // ── 4. Generate AI summary via Claude ────────────────────────────────────
  let summary: InterviewSummary
  try {
    summary = await generateInterviewSummary({
      candidateName,
      jobTitle,
      jobDescription,
      transcript,
      callDurationSecs,
      customSystemPrompt,
      interviewTone,
    })
  } catch (err) {
    console.error('[complete] Claude summary failed:', err)
    summary = {
      overallScore: 0,
      recommendation: 'maybe',
      summary: 'Summary could not be auto-generated. Please review the transcript manually.',
      strengths: [],
      concerns: ['Automated scoring failed — manual review required'],
      questionScores: [],
      generatedAt: new Date().toISOString(),
    }
  }

  // ── 5. Persist to screenings ──────────────────────────────────────────────
  await db
    .update(screenings)
    .set({
      status: 'completed',
      callDurationSecs: Math.round(callDurationSecs),
      transcript: transcript.map((t, i) => ({
        speaker: t.speaker,
        text: t.text,
        timestamp: i,
      })),
      score: summary.overallScore,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      scoreBreakdown: summary as any,
      updatedAt: new Date(),
    })
    .where(eq(screenings.id, screeningId))

  // ── 6. Update candidate status → screened ────────────────────────────────
  await db
    .update(candidates)
    .set({ status: 'screened', updatedAt: new Date() })
    .where(eq(candidates.id, candidateId))

  return NextResponse.json({
    success: true,
    overallScore: summary.overallScore,
    recommendation: summary.recommendation,
  })
}