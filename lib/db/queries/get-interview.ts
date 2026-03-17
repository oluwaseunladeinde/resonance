/**
 * lib/db/queries/get-interview.ts
 * ---------------------------------------------------------------------------
 * Fetches all data needed to render the interview portal page.
 * Joins screenings → candidates → jobs in a single query.
 *
 * Returns null if the interview ID doesn't exist — the page calls notFound().
 */

import { db } from '@/lib/db'
import { screenings, candidates, jobs } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export type InterviewData = {
    screening: {
        id: string
        status: string
        attemptNumber: number
        interviewScheduledAt: Date | null
        scheduledMeetingUrl: string | null
    }
    candidate: {
        id: string
        name: string
    }
    job: {
        id: string
        title: string
        description: string | null
        department: string | null
        location: string | null
    }
}

export async function getInterviewById(
    id: string
): Promise<InterviewData | null> {
    const rows = await db
        .select({
            // screening fields
            screeningId: screenings.id,
            screeningStatus: screenings.status,
            attemptNumber: screenings.attemptNumber,
            interviewScheduledAt: screenings.interviewScheduledAt,
            scheduledMeetingUrl: screenings.scheduledMeetingUrl,
            // candidate fields
            candidateId: candidates.id,
            candidateName: candidates.name,
            // job fields
            jobId: jobs.id,
            jobTitle: jobs.title,
            jobDescription: jobs.description,
            jobDepartment: jobs.department,
            jobLocation: jobs.location,
        })
        .from(screenings)
        .innerJoin(candidates, eq(screenings.candidateId, candidates.id))
        .innerJoin(jobs, eq(screenings.jobId, jobs.id))
        .where(eq(screenings.id, id))
        .limit(1)

    if (rows.length === 0) return null

    const row = rows[0]

    return {
        screening: {
            id: row.screeningId,
            status: row.screeningStatus,
            attemptNumber: row.attemptNumber,
            interviewScheduledAt: row.interviewScheduledAt,
            scheduledMeetingUrl: row.scheduledMeetingUrl,
        },
        candidate: {
            id: row.candidateId,
            name: row.candidateName,
        },
        job: {
            id: row.jobId,
            title: row.jobTitle,
            description: row.jobDescription,
            department: row.jobDepartment,
            location: row.jobLocation,
        },
    }
}