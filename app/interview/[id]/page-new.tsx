/**
 * app/interview/[id]/page.tsx
 * ---------------------------------------------------------------------------
 * Public interview portal — redesigned to fit one screen without scrolling.
 * Dark theme matching the mockup: deep navy/purple background, glass cards.
 *
 * Layout:
 *   ┌─────────────────────────────────────────────────────────────┐
 *   │  HEADER — logo left · "AI Interview Portal" badge right     │
 *   ├─────────────────────────────────────────────────────────────┤
 *   │  INFO BAR — role title · tags (Full-time / Remote / mins)   │
 *   ├──────────────────────────┬──────────────────────────────────┤
 *   │  LEFT                    │  RIGHT                           │
 *   │  Interview Details       │  Before You Begin (2×2 grid)     │
 *   │  (position, location,    │  ─────────────────────────────── │
 *   │   duration, type,        │  Ready to Begin                  │
 *   │   dept, lang)            │  Name input + Start button       │
 *   │  ─────────────────────── │                                  │
 *   │  What to Expect          │                                  │
 *   │  (5 bullet points)       │                                  │
 *   └──────────────────────────┴──────────────────────────────────┘
 */

import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getInterviewById } from '@/lib/db/queries/get-interview'
import { InterviewPortalClient } from '@/components/interview/interview-portal-client'

export async function generateMetadata({
    params,
}: {
    params: Promise<{ id: string }>
}): Promise<Metadata> {
    const { id } = await params
    const data = await getInterviewById(id)
    const title = data?.job.title ?? 'Interview Session'
    return {
        title: `${title} — Resonance Interview`,
        description: `You've been invited to complete an AI-powered screening interview for ${title}.`,
        robots: { index: false, follow: false },
    }
}

export default async function InterviewPortalPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const data = await getInterviewById(id)
    if (!data) notFound()

    return (
        <InterviewPortalClient
            interviewId={id}
            jobTitle={data.job.title}
            department={data.job.department}
            location={data.job.location}
            description={data.job.description}
            candidateName={data.candidate.name}
            scheduledAt={data.screening.interviewScheduledAt?.toISOString() ?? null}
            screeningStatus={data.screening.status}
        />
    )
}