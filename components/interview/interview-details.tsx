/**
 * components/interview/interview-details.tsx
 * ---------------------------------------------------------------------------
 * Left column of the interview portal — displays job and schedule information.
 * Server component — no client state needed.
 *
 * All fields fall back gracefully when data is placeholder/null.
 */

import {
    Briefcase, MapPin, Calendar, Clock,
    Globe, Mic, CheckCircle2, Info, Hash,
} from 'lucide-react'
import type { InterviewData } from '@/lib/db/queries/get-interview'

interface InterviewDetailsProps {
    data: InterviewData | null
}

function formatScheduledDate(date: Date | null): string {
    if (!date) return 'Flexible — start when ready'
    return new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short',
    }).format(date)
}

// What to expect — static bullet list shown on every interview
const WHAT_TO_EXPECT = [
    'An AI voice agent will greet you and guide the interview',
    'Questions are based on the role requirements',
    'Speak clearly and take your time with each answer',
    'The call typically lasts 20–35 minutes',
    'You will receive a follow-up email after the review',
]

export function InterviewDetails({ data }: InterviewDetailsProps) {
    // Graceful placeholders when no real data exists yet
    const jobTitle = data?.job.title ?? 'Interview Session'
    const department = data?.job.department ?? null
    const location = data?.job.location ?? 'Remote'
    const description = data?.job.description ?? null
    const scheduledAt = data?.screening.interviewScheduledAt ?? null
    const attemptNum = data?.screening.attemptNumber ?? 1
    const interviewId = data?.screening.id ?? null

    return (
        <div className="flex flex-col gap-6">

            {/* ── Job card ──────────────────────────────────────────────────────── */}
            <div
                className="bg-white rounded-2xl border border-[#E5E7EB] p-6"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
            >
                {/* Company badge */}
                <div className="inline-flex items-center gap-2 bg-[#EEF0FF] border border-[#C7D2FE]
          text-[#6C47FF] text-xs font-semibold tracking-wide uppercase
          px-3 py-1.5 rounded-full mb-4">
                    <Briefcase className="w-3.5 h-3.5" />
                    Job Opportunity
                </div>

                {/* Role title */}
                <h2 className="text-2xl font-extrabold text-[#111827] leading-tight mb-2">
                    {jobTitle}
                </h2>

                {/* Department & location */}
                <div className="flex flex-wrap gap-3 mb-4">
                    {department && (
                        <span className="flex items-center gap-1.5 text-sm text-[#6B7280]">
                            <Briefcase className="w-4 h-4 text-[#9CA3AF]" />
                            {department}
                        </span>
                    )}
                    <span className="flex items-center gap-1.5 text-sm text-[#6B7280]">
                        <MapPin className="w-4 h-4 text-[#9CA3AF]" />
                        {location}
                    </span>
                </div>

                {/* Description — shown only when available */}
                {description && (
                    <p className="text-sm text-[#6B7280] leading-relaxed border-t border-[#F3F4F6] pt-4">
                        {description}
                    </p>
                )}
            </div>

            {/* ── Interview details card ─────────────────────────────────────────── */}
            <div
                className="bg-white rounded-2xl border border-[#E5E7EB] p-6"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
            >
                <h3 className="text-sm font-bold text-[#111827] uppercase tracking-widest mb-5">
                    Interview Details
                </h3>

                <div className="flex flex-col gap-4">

                    {/* Scheduled date/time */}
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#EEF0FF] flex items-center justify-center shrink-0">
                            <Calendar className="w-4 h-4 text-[#6C47FF]" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wide mb-0.5">
                                Scheduled
                            </p>
                            <p className="text-sm font-medium text-[#111827]">
                                {formatScheduledDate(scheduledAt)}
                            </p>
                        </div>
                    </div>

                    {/* Duration */}
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#F0FDF4] flex items-center justify-center shrink-0">
                            <Clock className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wide mb-0.5">
                                Est. Duration
                            </p>
                            <p className="text-sm font-medium text-[#111827]">20 – 35 minutes</p>
                        </div>
                    </div>

                    {/* Language */}
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#FFF7ED] flex items-center justify-center shrink-0">
                            <Globe className="w-4 h-4 text-orange-500" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wide mb-0.5">
                                Language
                            </p>
                            <p className="text-sm font-medium text-[#111827]">English</p>
                        </div>
                    </div>

                    {/* Format */}
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#F5F3FF] flex items-center justify-center shrink-0">
                            <Mic className="w-4 h-4 text-[#7C3AED]" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wide mb-0.5">
                                Format
                            </p>
                            <p className="text-sm font-medium text-[#111827]">AI Voice Interview</p>
                        </div>
                    </div>

                    {/* Attempt number — shown if > 1 */}
                    {attemptNum > 1 && (
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-[#FFF7ED] flex items-center justify-center shrink-0">
                                <Hash className="w-4 h-4 text-amber-500" />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wide mb-0.5">
                                    Attempt
                                </p>
                                <p className="text-sm font-medium text-[#111827]">
                                    Attempt {attemptNum}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Interview ID — small, for support reference */}
                    {interviewId && (
                        <div className="mt-1 pt-4 border-t border-[#F3F4F6]">
                            <p className="text-[11px] font-mono text-[#9CA3AF]">
                                Ref: {interviewId}
                            </p>
                        </div>
                    )}

                </div>
            </div>

            {/* ── What to expect ────────────────────────────────────────────────── */}
            <div
                className="bg-[#F9FAFB] rounded-2xl border border-[#E5E7EB] p-6"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.03)' }}
            >
                <div className="flex items-center gap-2 mb-4">
                    <Info className="w-4 h-4 text-[#6C47FF]" />
                    <h3 className="text-sm font-bold text-[#111827]">What to expect</h3>
                </div>
                <ul className="flex flex-col gap-3">
                    {WHAT_TO_EXPECT.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span className="text-sm text-[#6B7280] leading-snug">{item}</span>
                        </li>
                    ))}
                </ul>
            </div>

        </div>
    )
}