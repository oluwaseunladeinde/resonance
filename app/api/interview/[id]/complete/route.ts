/**
 * app/api/interview/[id]/complete/route.ts
 * ---------------------------------------------------------------------------
 * Called by the client when an interview session ends (naturally or manually).
 *
 * Flow:
 *  1. Parse + validate request body
 *  2. Verify the screening row exists
 *  3. Call Claude to generate structured InterviewSummary
 *  4. Persist transcript + score + summary → screenings table
 *  5. Flip candidate status → 'screened'
 *
 * Public route — no auth. The screening UUID acts as the access token.
 */

import { NextRequest, NextResponse } from 'next/server'
import { db, screenings, candidates } from '@/lib/db'
import { eq } from 'drizzle-orm'
import { generateInterviewSummary } from '@/lib/interview/generate-summary'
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

    // ── 2. Verify screening exists ────────────────────────────────────────────
    const existing = await db
        .select({ id: screenings.id, candidateId: screenings.candidateId })
        .from(screenings)
        .where(eq(screenings.id, screeningId))
        .limit(1)

    if (existing.length === 0) {
        return NextResponse.json({ error: 'Screening not found' }, { status: 404 })
    }

    const candidateId = existing[0].candidateId

    // ── 3. Generate AI summary via Claude ────────────────────────────────────
    let summary: InterviewSummary
    try {
        summary = await generateInterviewSummary({
            candidateName,
            jobTitle,
            jobDescription,
            transcript,
            callDurationSecs,
        })
    } catch (err) {
        console.error('[complete] Claude summary failed:', err)
        // Graceful fallback — still saves the transcript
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

    // ── 4. Persist to screenings ──────────────────────────────────────────────
    // scoreBreakdown column is jsonb — we store the full InterviewSummary
    // object there so the recruiter page can read it back without a second
    // Claude call.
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
            scoreBreakdown: summary as any,   // jsonb stores the full InterviewSummary
            updatedAt: new Date(),
        })
        .where(eq(screenings.id, screeningId))

    // ── 5. Update candidate status → screened ────────────────────────────────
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