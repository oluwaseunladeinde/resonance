/**
 * app/interview/[id]/page.tsx
 * ---------------------------------------------------------------------------
 * Public interview portal — accessible to anyone with the link.
 * No authentication required (see middleware.ts — /interview/(.*) is public).
 *
 * Server Component:
 *  - Fetches screening + candidate + job data by ID from the database
 *  - If ID not found → calls notFound() → renders not-found.tsx
 *  - Passes data down to client components for display
 *
 * Layout: two-column on desktop (details left, join card right),
 * single column on mobile.
 */

import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getInterviewById } from '@/lib/db/queries/get-interview'
import { InterviewHeader } from '@/components/interview/interview-header'
import { InterviewDetails } from '@/components/interview/interview-details'
import { InterviewJoinCard } from '@/components/interview/interview-join-card'

// ─── Metadata ─────────────────────────────────────────────────────────────────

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
        robots: { index: false, follow: false }, // interview links are private
    }
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function InterviewPortalPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params

    // Fetch from DB — null means the ID doesn't exist
    const data = await getInterviewById(id)

    if (!data) {
        notFound()
    }

    const jobTitle = data.job.title ?? 'Interview Session'
    const candidateName = data.candidate.name ?? ''

    return (
        <div className="min-h-screen flex flex-col" style={{ background: '#F3F4F6' }}>

            {/* Public header — logo + "Interview Portal" badge */}
            <InterviewHeader />

            {/* Page content */}
            <div className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-10">

                {/* Page intro */}
                <div className="mb-8 text-center">
                    <p className="text-xs font-semibold tracking-widest uppercase text-[#6C47FF] mb-2">
                        AI Screening Interview
                    </p>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-[#111827] mb-3">
                        {jobTitle}
                    </h1>
                    <p className="text-[#6B7280] text-base max-w-lg mx-auto leading-relaxed">
                        Welcome, {candidateName || 'candidate'}. Please review the details
                        below and confirm your name before starting.
                    </p>
                </div>

                {/* Two-column layout */}
                <div className="grid lg:grid-cols-[1fr_420px] gap-6 items-start">

                    {/* Left — interview details */}
                    <InterviewDetails data={data} />

                    {/* Right — join card (sticky on desktop) */}
                    <div className="lg:sticky lg:top-6">
                        <InterviewJoinCard
                            interviewId={id}
                            candidateName={candidateName}
                            jobTitle={jobTitle}
                        />
                    </div>

                </div>
            </div>

            {/* Footer */}
            <footer className="py-6 text-center">
                <p className="text-xs text-[#9CA3AF]">
                    © {new Date().getFullYear()} Resonance AI — Powered by AI Voice Technology
                </p>
            </footer>

        </div>
    )
}