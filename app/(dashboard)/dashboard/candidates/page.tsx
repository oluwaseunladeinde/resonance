/**
 * app/(dashboard)/candidates/page.tsx
 * ---------------------------------------------------------------------------
 * Candidate pipeline — shows all candidates across all jobs with status,
 * score, and quick-action buttons. Filterable by status and job.
 */

import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import {
    Users, Phone, CalendarCheck, CheckCircle2,
    Clock, Search, Filter, Upload, MoreHorizontal,
    Star, XCircle, AlertCircle,
} from 'lucide-react'
import Link from 'next/link'
import { PageShell } from '@/components/dashboard/shared/page-shell'

// ─── Placeholder candidates ───────────────────────────────────────────────────
const CANDIDATES = [
    { id: 'c1', name: 'Sarah Johnson', email: 'sarah.j@email.com', job: 'Senior Software Engineer', status: 'scheduled' as const, score: 87, time: '2 min ago' },
    { id: 'c2', name: 'Mark Davis', email: 'mark.d@email.com', job: 'Product Manager', status: 'scheduled' as const, score: 79, time: '15 min ago' },
    { id: 'c3', name: 'Aisha Okonkwo', email: 'aisha.o@email.com', job: 'UX Designer', status: 'screened' as const, score: 91, time: '1 hr ago' },
    { id: 'c4', name: 'James Thornton', email: 'james.t@email.com', job: 'Senior Software Engineer', status: 'screened' as const, score: 62, time: '2 hrs ago' },
    { id: 'c5', name: 'Priya Mehta', email: 'priya.m@email.com', job: 'Data Analyst', status: 'calling' as const, score: null, time: 'Just now' },
    { id: 'c6', name: 'Carlos Rivera', email: 'carlos.r@email.com', job: 'Sales Development Rep', status: 'pending' as const, score: null, time: '3 hrs ago' },
    { id: 'c7', name: 'Emma Williams', email: 'emma.w@email.com', job: 'Product Manager', status: 'pending' as const, score: null, time: '4 hrs ago' },
    { id: 'c8', name: 'Raj Patel', email: 'raj.p@email.com', job: 'Senior Software Engineer', status: 'rejected' as const, score: 41, time: '1 day ago' },
    { id: 'c9', name: 'Lisa Chen', email: 'lisa.c@email.com', job: 'Data Analyst', status: 'no_answer' as const, score: null, time: '1 day ago' },
]

const STATUS_CONFIG = {
    scheduled: { label: 'Interview Scheduled', icon: CalendarCheck, bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-400' },
    screened: { label: 'Screened', icon: CheckCircle2, bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-400' },
    calling: { label: 'Calling Now', icon: Phone, bg: 'bg-[#EEF0FF]', text: 'text-[#6C47FF]', dot: 'bg-[#6C47FF]' },
    pending: { label: 'Pending', icon: Clock, bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-400' },
    rejected: { label: 'Not Progressed', icon: XCircle, bg: 'bg-[#F3F4F6]', text: 'text-[#6B7280]', dot: 'bg-[#9CA3AF]' },
    no_answer: { label: 'No Answer', icon: AlertCircle, bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-400' },
}

function ScoreBadge({ score }: { score: number | null }) {
    if (score === null) return <span className="text-xs text-[#9CA3AF]">Pending</span>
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

export default async function CandidatesPage() {
    const { userId } = await auth()
    if (!userId) redirect('/sign-in')

    const byStatus = (s: string) => CANDIDATES.filter(c => c.status === s).length

    return (
        <PageShell
            title="Candidates"
            subtitle={`${CANDIDATES.length} total across all jobs`}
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
                {(Object.keys(STATUS_CONFIG) as (keyof typeof STATUS_CONFIG)[]).map(key => {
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

                {/* Header */}
                <div className="grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 items-center
          px-6 py-3 border-b border-[#F3F4F6] bg-[#F9FAFB]">
                    {['', 'Candidate', 'Job', 'Status', 'Score', ''].map((h, i) => (
                        <p key={i} className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wide">{h}</p>
                    ))}
                </div>

                {/* Rows */}
                {CANDIDATES.map((c, idx) => {
                    const cfg = STATUS_CONFIG[c.status]
                    return (
                        <div key={c.id}
                            className={`grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 items-center
                px-6 py-4 hover:bg-[#F9FAFB] transition-colors duration-150
                ${idx < CANDIDATES.length - 1 ? 'border-b border-[#F3F4F6]' : ''}`}
                        >
                            {/* Avatar */}
                            <div
                                className="w-9 h-9 rounded-full flex items-center justify-center
                  text-white text-xs font-bold shrink-0"
                                style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                            >
                                {c.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                            </div>

                            {/* Name + email */}
                            <div className="min-w-0">
                                <p className="font-semibold text-[#111827] text-sm truncate">{c.name}</p>
                                <p className="text-xs text-[#9CA3AF] truncate">{c.email}</p>
                            </div>

                            {/* Job */}
                            <p className="text-xs text-[#6B7280] truncate max-w-[140px] hidden md:block">
                                {c.job}
                            </p>

                            {/* Status badge */}
                            <div className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1
                rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
                                <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}
                  ${c.status === 'calling' ? 'animate-pulse' : ''}`} />
                                {cfg.label}
                            </div>

                            {/* Score */}
                            <ScoreBadge score={c.score} />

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
            </div>
        </PageShell>
    )
}