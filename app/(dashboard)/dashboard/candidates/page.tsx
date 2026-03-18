/**
 * app/(dashboard)/candidates/page.tsx
 * ---------------------------------------------------------------------------
 * Candidate pipeline — reads real candidates from the DB for the signed-in
 * recruiter, with status badges, score badges, and links to detail pages.
 */

import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { syncUser } from '@/lib/actions/sync-user'
import { db } from '@/lib/db'
import { candidates, jobs } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'
import {
    Phone, CalendarCheck, CheckCircle2, Clock,
    Search, Filter, Upload, MoreHorizontal,
    Star, XCircle, AlertCircle, Users,
} from 'lucide-react'
import Link from 'next/link'
import { PageShell } from '@/components/dashboard/shared/page-shell'

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS_CONFIG = {
    scheduled: { label: 'Interview Scheduled', icon: CalendarCheck, bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-400' },
    screened: { label: 'Screened', icon: CheckCircle2, bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-400' },
    calling: { label: 'Calling Now', icon: Phone, bg: 'bg-[#EEF0FF]', text: 'text-[#6C47FF]', dot: 'bg-[#6C47FF]' },
    pending: { label: 'Pending', icon: Clock, bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-400' },
    rejected: { label: 'Not Progressed', icon: XCircle, bg: 'bg-[#F3F4F6]', text: 'text-[#6B7280]', dot: 'bg-[#9CA3AF]' },
    no_answer: { label: 'No Answer', icon: AlertCircle, bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-400' },
} as const

type CandidateStatus = keyof typeof STATUS_CONFIG

function ScoreBadge({ score }: { score: number | null }) {
    if (score === null) return <span className="text-xs text-[#9CA3AF]">—</span>
    const color = score >= 80 ? 'text-emerald-600 bg-emerald-50'
        : score >= 60 ? 'text-amber-600 bg-amber-50'
            : 'text-red-600 bg-red-50'
    return (
        <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${color}`}>
            <Star className="w-3 h-3" />
            {score}
        </div>
    )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function CandidatesPage() {
    const { userId: clerkId } = await auth()
    if (!clerkId) redirect('/sign-in')

    // Resolve internal user id
    const user = await syncUser()
    if (!user) redirect('/sign-in')

    // Fetch all candidates for this recruiter, joined with their job title
    // and their most recent screening score
    const rows = await db
        .select({
            id: candidates.id,
            name: candidates.name,
            email: candidates.email,
            status: candidates.status,
            createdAt: candidates.createdAt,
            jobTitle: jobs.title,
        })
        .from(candidates)
        .innerJoin(jobs, eq(candidates.jobId, jobs.id))
        .where(eq(candidates.userId, user.id))
        .orderBy(desc(candidates.createdAt))

    // Fetch scores separately — one per candidate (most recent screening)
    // We do this in one round-trip using a subquery approach via raw aggregation
    // For simplicity here we do it per candidate using a map lookup from the
    // screenings table. We'll fetch all screenings for this user's candidates.
    const { screenings } = await import('@/lib/db/schema')
    const { sql, inArray } = await import('drizzle-orm')

    let scoreMap: Record<string, number | null> = {}
    if (rows.length > 0) {
        const candidateIds = rows.map(r => r.id)
        const screeningRows = await db
            .selectDistinctOn([screenings.candidateId], {
                candidateId: screenings.candidateId,
                score: screenings.score,
            })
            .from(screenings)
            .where(inArray(screenings.candidateId, candidateIds))
            .orderBy(screenings.candidateId, desc(screenings.updatedAt))

        for (const s of screeningRows) {
            scoreMap[s.candidateId] = s.score
        }
    }

    const byStatus = (s: string) => rows.filter(c => c.status === s).length

    return (
        <PageShell
            title="Candidates"
            subtitle={`${rows.length} total across all jobs`}
            cta={
                <Link
                    href="/dashboard/candidates/import"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-white
            px-5 py-2.5 rounded-xl hover:opacity-90 transition-all"
                    style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                >
                    <Upload className="w-4 h-4" />
                    Import Candidates
                </Link>
            }
        >
            {/* ── Status summary pills ───────────────────────────────────────── */}
            <div className="flex flex-wrap gap-3">
                {(Object.keys(STATUS_CONFIG) as CandidateStatus[]).map(key => {
                    const { label, bg, text, dot } = STATUS_CONFIG[key]
                    const count = byStatus(key)
                    return (
                        <div key={key}
                            className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl
                border border-[#E5E7EB] ${bg} cursor-pointer hover:border-[#6C47FF]/40 transition-all`}
                        >
                            <div className={`w-2 h-2 rounded-full ${dot}`} />
                            <span className={`text-xs font-semibold ${text}`}>{label}</span>
                            <span className={`text-xs font-bold ${text} bg-white/70 px-1.5 py-0.5 rounded-full`}>
                                {count}
                            </span>
                        </div>
                    )
                })}
            </div>

            {/* ── Search + filter ────────────────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                    <input type="text" placeholder="Search candidates…"
                        className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-[#E5E7EB]
              rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6C47FF]/20
              focus:border-[#6C47FF] transition-all placeholder:text-[#9CA3AF]" />
                </div>
                <button className="inline-flex items-center gap-2 text-sm font-medium
          text-[#374151] bg-white border border-[#E5E7EB] px-4 py-2.5 rounded-xl
          hover:border-[#6C47FF] hover:text-[#6C47FF] transition-all">
                    <Filter className="w-4 h-4" />
                    Filter by job
                </button>
            </div>

            {/* ── Candidates table ───────────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>

                {rows.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center px-6">
                        <div className="w-14 h-14 rounded-2xl bg-[#EEF0FF] flex items-center justify-center mb-4">
                            <Users className="w-7 h-7 text-[#6C47FF]" />
                        </div>
                        <h3 className="text-base font-bold text-[#111827] mb-1">No candidates yet</h3>
                        <p className="text-sm text-[#9CA3AF] max-w-xs">
                            Candidates will appear here once they're imported or complete an AI screening interview.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Header */}
                        <div className="grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 items-center
              px-6 py-3 border-b border-[#F3F4F6] bg-[#F9FAFB]">
                            {['', 'Candidate', 'Job', 'Status', 'Score', ''].map((h, i) => (
                                <p key={i} className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wide">{h}</p>
                            ))}
                        </div>

                        {/* Rows */}
                        {rows.map((c, idx) => {
                            const statusKey = (STATUS_CONFIG[c.status as CandidateStatus]
                                ? c.status as CandidateStatus
                                : 'pending')
                            const cfg = STATUS_CONFIG[statusKey]
                            const score = scoreMap[c.id] ?? null
                            return (
                                <div key={c.id}
                                    className={`grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 items-center
                    px-6 py-4 hover:bg-[#F9FAFB] transition-colors duration-150
                    ${idx < rows.length - 1 ? 'border-b border-[#F3F4F6]' : ''}`}
                                >
                                    {/* Avatar */}
                                    <div
                                        className="w-9 h-9 rounded-full flex items-center justify-center
                      text-white text-xs font-bold shrink-0"
                                        style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                                    >
                                        {c.name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
                                    </div>

                                    {/* Name + email */}
                                    <div className="min-w-0">
                                        <p className="font-semibold text-[#111827] text-sm truncate">{c.name}</p>
                                        <p className="text-xs text-[#9CA3AF] truncate">{c.email}</p>
                                    </div>

                                    {/* Job */}
                                    <p className="text-xs text-[#6B7280] truncate max-w-[140px] hidden md:block">
                                        {c.jobTitle}
                                    </p>

                                    {/* Status badge */}
                                    <div className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1
                    rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
                                        <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}
                      ${c.status === 'calling' ? 'animate-pulse' : ''}`} />
                                        {cfg.label}
                                    </div>

                                    {/* Score */}
                                    <ScoreBadge score={score} />

                                    {/* Actions */}
                                    <div className="flex items-center gap-1">
                                        <Link href={`/dashboard/candidates/${c.id}`}
                                            className="text-xs font-semibold text-[#6C47FF] hover:text-[#5835EE]
                        px-2.5 py-1.5 rounded-lg hover:bg-[#EEF0FF] transition-all">
                                            View
                                        </Link>
                                        <button className="w-7 h-7 rounded-lg flex items-center justify-center
                      text-[#9CA3AF] hover:text-[#374151] hover:bg-[#F3F4F6] transition-all">
                                            <MoreHorizontal className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )
                        })}
                    </>
                )}
            </div>
        </PageShell>
    )
}