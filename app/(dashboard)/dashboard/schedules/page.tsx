/**
 * app/(dashboard)/schedules/page.tsx
 * ---------------------------------------------------------------------------
 * Server component — fetches all jobs + candidates + screenings for the
 * signed-in recruiter, then passes the data to the client component which
 * handles the four interactive filters.
 */

import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { syncUser } from '@/lib/actions/sync-user'
import { db } from '@/lib/db'
import {
    jobs, candidates, screenings,
} from '@/lib/db/schema'
import { eq, desc, inArray } from 'drizzle-orm'
import { SchedulesClient } from '@/components/dashboard/schedules-client'
import type { InterviewSummary } from '@/lib/interview/types'
import type { QuestionScore } from '@/lib/db/schema/screenings'

export default async function SchedulesPage() {
    const { userId: clerkId } = await auth()
    if (!clerkId) redirect('/sign-in')

    const user = await syncUser()
    if (!user) redirect('/sign-in')

    // ── Fetch all jobs for this recruiter ──────────────────────────────────────
    const jobRows = await db
        .select({ id: jobs.id, title: jobs.title })
        .from(jobs)
        .where(eq(jobs.userId, user.id))
        .orderBy(desc(jobs.createdAt))

    if (jobRows.length === 0) {
        return <SchedulesClient jobs={[]} candidateRows={[]} screeningRows={[]} />
    }

    const jobIds = jobRows.map(j => j.id)

    // ── Fetch all candidates for those jobs ────────────────────────────────────
    const candidateRows = await db
        .select({
            id: candidates.id,
            name: candidates.name,
            email: candidates.email,
            jobId: candidates.jobId,
            status: candidates.status,
            interviewType: candidates.interviewType,
            createdAt: candidates.createdAt,
        })
        .from(candidates)
        .where(inArray(candidates.jobId, jobIds))
        .orderBy(desc(candidates.createdAt))

    // ── Fetch all screenings for those candidates ──────────────────────────────
    let screeningRows: {
        id: string
        candidateId: string
        jobId: string
        status: string
        score: number | null
        callDurationSecs: number | null
        scoreBreakdown: QuestionScore[] | null
        updatedAt: Date
    }[] = []

    if (candidateRows.length > 0) {
        const candidateIds = candidateRows.map(c => c.id)
        const raw = await db
            .selectDistinctOn([screenings.candidateId], {
                id: screenings.id,
                candidateId: screenings.candidateId,
                jobId: screenings.jobId,
                status: screenings.status,
                score: screenings.score,
                callDurationSecs: screenings.callDurationSecs,
                scoreBreakdown: screenings.scoreBreakdown,
                updatedAt: screenings.updatedAt,
            })
            .from(screenings)
            .where(inArray(screenings.candidateId, candidateIds))
            .orderBy(screenings.candidateId, desc(screenings.updatedAt))

        screeningRows = raw
    }

    return (
        <SchedulesClient
            jobs={jobRows}
            candidateRows={candidateRows.map(c => ({
                id: c.id,
                name: c.name,
                email: c.email,
                jobId: c.jobId,
                status: c.status,
                interviewType: c.interviewType,
                createdAt: c.createdAt.toISOString(),
            }))}
            screeningRows={screeningRows.map(s => ({
                id: s.id,
                candidateId: s.candidateId,
                jobId: s.jobId,
                status: s.status,
                score: s.score,
                callDurationSecs: s.callDurationSecs,
                summary: s.scoreBreakdown ? {
                    overallScore: s.score ?? 0,
                    recommendation: 'maybe', // Default recommendation when no summary exists
                    summary: '',
                    strengths: [],
                    concerns: [],
                    questionScores: s.scoreBreakdown.map(q => ({
                        question: q.question,
                        answer: '', // Not available in the schema
                        score: q.score,
                        notes: q.rationale,
                    })),
                    generatedAt: s.updatedAt.toISOString(),
                } : null,
                updatedAt: s.updatedAt.toISOString(),
            }))}
        />
    )
}