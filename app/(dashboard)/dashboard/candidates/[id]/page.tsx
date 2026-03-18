/**
 * app/(dashboard)/candidates/[id]/page.tsx
 * ---------------------------------------------------------------------------
 * Recruiter-facing candidate detail page.
 *
 * Layout:
 *  ┌────────────────────────────────────────────────────────────┐
 *  │  Back link + candidate name + status badge + action btns   │
 *  ├─────────────────────────────┬──────────────────────────────┤
 *  │  LEFT col                   │  RIGHT col                   │
 *  │  • Candidate info card      │  • AI Summary card           │
 *  │  • Job details              │    - Score ring              │
 *  │                             │    - Recommendation badge    │
 *  │                             │    - Overview text           │
 *  │                             │    - Strengths               │
 *  │                             │    - Concerns                │
 *  ├─────────────────────────────┴──────────────────────────────┤
 *  │  Per-question scores table                                  │
 *  ├────────────────────────────────────────────────────────────┤
 *  │  Full transcript                                            │
 *  └────────────────────────────────────────────────────────────┘
 */

import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@clerk/nextjs/server'
import {
    ArrowLeft, Mail, Phone, Linkedin, FileText,
    Briefcase, MapPin, Clock, CheckCircle2,
    AlertCircle, Star, Calendar, ExternalLink,
} from 'lucide-react'
import { getCandidateById } from '@/lib/db/queries/get-candidate'
import { RECOMMENDATION_CONFIG } from '@/lib/interview/types'
import { PageShell } from '@/components/dashboard/shared/page-shell'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtDuration(secs: number | null): string {
    if (!secs) return '—'
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}m ${s}s`
}

function fmtDate(date: Date | null): string {
    if (!date) return '—'
    return new Intl.DateTimeFormat('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
    }).format(date)
}

function ScoreRing({ score }: { score: number | null }) {
    if (score === null) return (
        <div className="flex flex-col items-center">
            <div className="w-24 h-24 rounded-full border-4 border-[#E5E7EB] flex items-center justify-center">
                <span className="text-[#9CA3AF] text-sm font-medium">N/A</span>
            </div>
            <p className="text-xs text-[#9CA3AF] mt-2">No score yet</p>
        </div>
    )
    const colour = score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : '#EF4444'
    const pct = (score / 100) * 283   // circumference of r=45 circle
    return (
        <div className="flex flex-col items-center">
            <div className="relative w-24 h-24">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#F3F4F6" strokeWidth="8" />
                    <circle cx="50" cy="50" r="42" fill="none"
                        stroke={colour} strokeWidth="8" strokeLinecap="round"
                        strokeDasharray={`${pct} 283`}
                        style={{ transition: 'stroke-dasharray 1s ease' }}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-extrabold text-[#111827]">{score}</span>
                    <span className="text-[10px] text-[#9CA3AF] font-medium">/ 100</span>
                </div>
            </div>
            <p className="text-xs text-[#6B7280] mt-2 font-medium">Overall Score</p>
        </div>
    )
}

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string; label: string }> = {
    pending: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-400', label: 'Pending' },
    calling: { bg: 'bg-[#EEF0FF]', text: 'text-[#6C47FF]', dot: 'bg-[#6C47FF]', label: 'Calling Now' },
    screened: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-400', label: 'Screened' },
    scheduled: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-400', label: 'Interview Scheduled' },
    rejected: { bg: 'bg-[#F3F4F6]', text: 'text-[#6B7280]', dot: 'bg-[#9CA3AF]', label: 'Not Progressed' },
    no_answer: { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-400', label: 'No Answer' },
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function CandidateDetailPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { userId } = await auth()
    if (!userId) redirect('/sign-in')

    const { id } = await params
    const data = await getCandidateById(id)
    if (!data) notFound()

    const { candidate, job, screening } = data
    const summary = screening?.summary ?? null
    const statusCfg = STATUS_STYLES[candidate.status] ?? STATUS_STYLES.pending

    // Pair up AI questions with candidate answers from the transcript
    const pairs: { question: string; answer: string }[] = []
    if (screening?.transcript) {
        let lastQ = ''
        for (const turn of screening.transcript) {
            if (turn.speaker === 'ai' && !turn.text.startsWith('Hi ') && !turn.text.startsWith('Thank you')) {
                lastQ = turn.text
            } else if (turn.speaker === 'candidate' && lastQ) {
                pairs.push({ question: lastQ, answer: turn.text })
                lastQ = ''
            }
        }
    }

    return (
        <PageShell
            title={candidate.name}
            subtitle={`Applied for ${job.title}`}
            cta={
                <Link href="/dashboard/candidates"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#6B7280]
            px-4 py-2.5 rounded-xl border border-[#E5E7EB] bg-white
            hover:border-[#6C47FF] hover:text-[#6C47FF] transition-all">
                    <ArrowLeft className="w-4 h-4" />
                    All Candidates
                </Link>
            }
        >

            {/* ── Top action bar ────────────────────────────────────────────── */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4
        bg-white rounded-2xl border border-[#E5E7EB]"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                <div className="flex items-center gap-3">
                    <div
                        className="w-10 h-10 rounded-full flex items-center justify-center
              text-white font-bold text-sm"
                        style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                    >
                        {candidate.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <p className="font-bold text-[#111827]">{candidate.name}</p>
                        <p className="text-xs text-[#9CA3AF]">{candidate.email}</p>
                    </div>
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full
            text-xs font-semibold ${statusCfg.bg} ${statusCfg.text}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
                        {statusCfg.label}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button className="text-sm font-semibold text-white px-4 py-2 rounded-xl
            hover:opacity-90 transition-all"
                        style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}>
                        Schedule Interview
                    </button>
                    <button className="text-sm font-semibold text-red-600 px-4 py-2 rounded-xl
            border border-red-200 bg-red-50 hover:bg-red-100 transition-all">
                        Reject
                    </button>
                </div>
            </div>

            {/* ── Two-column: info left, summary right ──────────────────────── */}
            <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">

                {/* Left ── candidate info + job ─────────────────────────────── */}
                <div className="flex flex-col gap-5">

                    {/* Candidate info */}
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6"
                        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                        <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest mb-4">
                            Contact Details
                        </h3>
                        <div className="flex flex-col gap-3">
                            {[
                                { icon: Mail, label: 'Email', value: candidate.email },
                                { icon: Phone, label: 'Phone', value: candidate.phone ?? '—' },
                                { icon: Linkedin, label: 'LinkedIn', value: candidate.linkedinUrl ?? '—', link: candidate.linkedinUrl ?? undefined },
                                { icon: FileText, label: 'Resume', value: candidate.resumeUrl ? 'View Resume' : '—', link: candidate.resumeUrl ?? undefined },
                            ].map(({ icon: Icon, label, value, link }) => (
                                <div key={label} className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-[#F3F4F6] flex items-center justify-center shrink-0">
                                        <Icon className="w-3.5 h-3.5 text-[#6B7280]" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-[#9CA3AF] font-medium uppercase tracking-wide">{label}</p>
                                        {link ? (
                                            <a href={link} target="_blank" rel="noopener noreferrer"
                                                className="text-sm text-[#6C47FF] font-medium hover:underline flex items-center gap-1">
                                                {value} <ExternalLink className="w-3 h-3" />
                                            </a>
                                        ) : (
                                            <p className="text-sm text-[#374151] font-medium">{value}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {candidate.notes && (
                                <div className="mt-2 pt-4 border-t border-[#F3F4F6]">
                                    <p className="text-[10px] text-[#9CA3AF] font-medium uppercase tracking-wide mb-1">Notes</p>
                                    <p className="text-sm text-[#6B7280] leading-relaxed">{candidate.notes}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Job details */}
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6"
                        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                        <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest mb-4">
                            Applied Role
                        </h3>
                        <div className="flex flex-col gap-3">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-[#EEF0FF] flex items-center justify-center shrink-0">
                                    <Briefcase className="w-3.5 h-3.5 text-[#6C47FF]" />
                                </div>
                                <div>
                                    <p className="text-[10px] text-[#9CA3AF] font-medium uppercase tracking-wide">Job Title</p>
                                    <p className="text-sm font-semibold text-[#111827]">{job.title}</p>
                                </div>
                            </div>
                            {job.department && (
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-[#F3F4F6] flex items-center justify-center shrink-0">
                                        <Briefcase className="w-3.5 h-3.5 text-[#6B7280]" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-[#9CA3AF] font-medium uppercase tracking-wide">Department</p>
                                        <p className="text-sm font-medium text-[#374151]">{job.department}</p>
                                    </div>
                                </div>
                            )}
                            {job.location && (
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-[#F3F4F6] flex items-center justify-center shrink-0">
                                        <MapPin className="w-3.5 h-3.5 text-[#6B7280]" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-[#9CA3AF] font-medium uppercase tracking-wide">Location</p>
                                        <p className="text-sm font-medium text-[#374151]">{job.location}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Screening meta */}
                    {screening && (
                        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6"
                            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                            <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest mb-4">
                                Screening Details
                            </h3>
                            <div className="flex flex-col gap-3">
                                {[
                                    { icon: Clock, label: 'Duration', value: fmtDuration(screening.callDurationSecs) },
                                    { icon: Calendar, label: 'Completed', value: fmtDate(screening.completedAt) },
                                ].map(({ icon: Icon, label, value }) => (
                                    <div key={label} className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-[#F3F4F6] flex items-center justify-center shrink-0">
                                            <Icon className="w-3.5 h-3.5 text-[#6B7280]" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-[#9CA3AF] font-medium uppercase tracking-wide">{label}</p>
                                            <p className="text-sm font-medium text-[#374151]">{value}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right ── AI Summary ───────────────────────────────────────── */}
                <div className="lg:sticky lg:top-6 flex flex-col gap-5">
                    {summary ? (
                        <>
                            {/* Score + recommendation */}
                            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6"
                                style={{ boxShadow: '0 4px 20px rgba(108,71,255,0.10)' }}>
                                <div className="flex items-center gap-2 mb-5">
                                    <div className="w-7 h-7 rounded-lg bg-[#EEF0FF] flex items-center justify-center">
                                        <Star className="w-3.5 h-3.5 text-[#6C47FF]" />
                                    </div>
                                    <h3 className="font-bold text-[#111827] text-sm">AI Assessment</h3>
                                    <span className="ml-auto text-[10px] text-[#9CA3AF] font-mono">
                                        {summary.generatedAt
                                            ? new Date(summary.generatedAt).toLocaleDateString()
                                            : ''}
                                    </span>
                                </div>

                                {/* Score ring + recommendation side by side */}
                                <div className="flex items-center justify-between gap-4 mb-5">
                                    <ScoreRing score={summary.overallScore} />
                                    <div className="flex-1">
                                        {(() => {
                                            const cfg = RECOMMENDATION_CONFIG[summary.recommendation] ?? RECOMMENDATION_CONFIG['maybe']
                                            return (
                                                <div className={`inline-flex items-center gap-2 px-3 py-1.5
                          rounded-full text-sm font-bold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                                                    <div className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                                                    {cfg.label}
                                                </div>
                                            )
                                        })()}
                                        <p className="text-xs text-[#6B7280] leading-relaxed mt-3">
                                            {summary.summary}
                                        </p>
                                    </div>
                                </div>

                                {/* Strengths */}
                                {(summary.strengths ?? []).length > 0 && (
                                    <div className="mb-4">
                                        <p className="text-[11px] font-bold text-emerald-600 uppercase tracking-wide mb-2">
                                            Strengths
                                        </p>
                                        <ul className="flex flex-col gap-1.5">
                                            {(summary.strengths ?? []).map((s, i) => (
                                                <li key={i} className="flex items-start gap-2 text-xs text-[#374151]">
                                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                                    {s}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Concerns */}
                                {(summary.concerns ?? []).length > 0 && (
                                    <div>
                                        <p className="text-[11px] font-bold text-amber-600 uppercase tracking-wide mb-2">
                                            Concerns
                                        </p>
                                        <ul className="flex flex-col gap-1.5">
                                            {(summary.concerns ?? []).map((c, i) => (
                                                <li key={i} className="flex items-start gap-2 text-xs text-[#374151]">
                                                    <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                                                    {c}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center"
                            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                            <div className="w-12 h-12 rounded-full bg-[#EEF0FF] flex items-center justify-center mx-auto mb-3">
                                <Star className="w-6 h-6 text-[#6C47FF]" />
                            </div>
                            <p className="text-sm font-semibold text-[#374151] mb-1">No assessment yet</p>
                            <p className="text-xs text-[#9CA3AF]">
                                The AI summary will appear here once the screening interview is completed.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Per-question scores ───────────────────────────────────────── */}
            {summary && (summary.questionScores ?? []).length > 0 && (
                <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden"
                    style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    <div className="px-6 py-4 border-b border-[#F3F4F6] bg-[#F9FAFB]">
                        <h3 className="font-bold text-[#111827]">Question-by-Question Breakdown</h3>
                    </div>
                    <div className="divide-y divide-[#F3F4F6]">
                        {(summary.questionScores ?? []).map((qs, i) => {
                            const score = qs.score
                            const colour = score >= 80 ? 'text-emerald-600 bg-emerald-50'
                                : score >= 60 ? 'text-amber-600 bg-amber-50'
                                    : 'text-red-600 bg-red-50'
                            return (
                                <div key={i} className="px-6 py-5">
                                    <div className="flex items-start justify-between gap-4 mb-2">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[11px] font-bold text-[#9CA3AF] bg-[#F3F4F6]
                        px-2 py-0.5 rounded-md font-mono">Q{i + 1}</span>
                                            <p className="text-sm font-semibold text-[#111827]">{qs.question}</p>
                                        </div>
                                        <div className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1
                      rounded-full text-xs font-bold ${colour}`}>
                                            <Star className="w-3 h-3" />
                                            {score}
                                        </div>
                                    </div>
                                    <p className="text-xs text-[#6B7280] leading-relaxed mb-1.5 pl-8">
                                        <span className="font-semibold text-[#374151]">Answer: </span>
                                        {qs.answer || '(no response)'}
                                    </p>
                                    <p className="text-xs text-[#9CA3AF] italic pl-8">{qs.notes}</p>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}

            {/* ── Full transcript ───────────────────────────────────────────── */}
            {screening && screening.transcript.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden"
                    style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    <div className="px-6 py-4 border-b border-[#F3F4F6] bg-[#F9FAFB] flex items-center justify-between">
                        <h3 className="font-bold text-[#111827]">Full Transcript</h3>
                        <span className="text-xs text-[#9CA3AF] font-mono">
                            {screening.transcript.length} turns
                        </span>
                    </div>
                    <div className="px-6 py-5 space-y-4 max-h-[600px] overflow-y-auto">
                        {screening.transcript.map((turn, i) => (
                            <div key={i} className={`flex gap-3 ${turn.speaker === 'candidate' ? 'flex-row-reverse' : ''}`}>
                                {/* Avatar */}
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center
                  text-[10px] font-bold text-white shrink-0`}
                                    style={{
                                        background: turn.speaker === 'ai'
                                            ? 'linear-gradient(135deg, #7C3AED, #4F46E5)'
                                            : '#374151'
                                    }}>
                                    {turn.speaker === 'ai' ? 'AI' : candidate.name.charAt(0)}
                                </div>
                                {/* Bubble */}
                                <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${turn.speaker === 'ai'
                                        ? 'bg-[#EEF0FF] text-[#1e1b4b] rounded-tl-sm'
                                        : 'bg-[#F3F4F6] text-[#111827] rounded-tr-sm'
                                    }`}>
                                    <p className={`text-[10px] font-bold mb-1 uppercase tracking-wide ${turn.speaker === 'ai' ? 'text-[#6C47FF]' : 'text-[#9CA3AF]'
                                        }`}>
                                        {turn.speaker === 'ai' ? 'Alicia · AI' : candidate.name}
                                    </p>
                                    {turn.text}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

        </PageShell>
    )
}