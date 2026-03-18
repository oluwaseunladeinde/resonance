/**
 * lib/db/queries/get-candidate.ts
 * ---------------------------------------------------------------------------
 * Fetches everything needed for the candidate detail page:
 * candidate info + job + their most recent completed screening + summary.
 */

import { db } from '@/lib/db'
import { candidates, screenings, jobs } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'
import type { InterviewSummary } from '@/lib/interview/types'

export type CandidateDetail = {
    candidate: {
        id: string
        name: string
        email: string
        phone: string | null
        linkedinUrl: string | null
        resumeUrl: string | null
        notes: string | null
        status: string
        createdAt: Date
    }
    job: {
        id: string
        title: string
        department: string | null
        location: string | null
    }
    screening: {
        id: string
        status: string
        score: number | null
        callDurationSecs: number | null
        transcript: { speaker: 'ai' | 'candidate'; text: string; timestamp: number }[]
        summary: InterviewSummary | null   // parsed from scoreBreakdown jsonb
        completedAt: Date | null
    } | null
}

export async function getCandidateById(
    candidateId: string
): Promise<CandidateDetail | null> {
    // Fetch candidate + job in one query
    const rows = await db
        .select({
            // candidate
            candidateId: candidates.id,
            candidateName: candidates.name,
            email: candidates.email,
            phone: candidates.phone,
            linkedinUrl: candidates.linkedinUrl,
            resumeUrl: candidates.resumeUrl,
            notes: candidates.notes,
            status: candidates.status,
            createdAt: candidates.createdAt,
            // job
            jobId: jobs.id,
            jobTitle: jobs.title,
            jobDepartment: jobs.department,
            jobLocation: jobs.location,
        })
        .from(candidates)
        .innerJoin(jobs, eq(candidates.jobId, jobs.id))
        .where(eq(candidates.id, candidateId))
        .limit(1)

    if (rows.length === 0) return null
    const row = rows[0]

    // Fetch the most recent completed screening separately
    const screeningRows = await db
        .select({
            id: screenings.id,
            status: screenings.status,
            score: screenings.score,
            callDurationSecs: screenings.callDurationSecs,
            transcript: screenings.transcript,
            scoreBreakdown: screenings.scoreBreakdown,
            updatedAt: screenings.updatedAt,
        })
        .from(screenings)
        .where(eq(screenings.candidateId, candidateId))
        .orderBy(desc(screenings.updatedAt))
        .limit(1)

    const screening = screeningRows[0] ?? null

    return {
        candidate: {
            id: row.candidateId,
            name: row.candidateName,
            email: row.email,
            phone: row.phone,
            linkedinUrl: row.linkedinUrl,
            resumeUrl: row.resumeUrl,
            notes: row.notes,
            status: row.status,
            createdAt: row.createdAt,
        },
        job: {
            id: row.jobId,
            title: row.jobTitle,
            department: row.jobDepartment,
            location: row.jobLocation,
        },
        screening: screening
            ? {
                id: screening.id,
                status: screening.status,
                score: screening.score,
                callDurationSecs: screening.callDurationSecs,
                // transcript is stored as TranscriptEntry[] in jsonb
                transcript: (screening.transcript as {
                    speaker: 'ai' | 'candidate'; text: string; timestamp: number
                }[]) ?? [],
                // scoreBreakdown holds the full InterviewSummary object
                summary: screening.scoreBreakdown as unknown as InterviewSummary | null,
                completedAt: screening.status === 'completed' ? screening.updatedAt : null,
            }
            : null,
    }
}