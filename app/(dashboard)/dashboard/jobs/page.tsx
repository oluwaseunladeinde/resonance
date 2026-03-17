/**
 * app/(dashboard)/jobs/page.tsx
 * ---------------------------------------------------------------------------
 * Jobs management page — lists all job postings for the signed-in recruiter.
 * Placeholder data until the job creation form is wired to the DB.
 */

import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import {
    Plus, Briefcase, MapPin, Users, CalendarCheck,
    MoreHorizontal, Search, Filter,
} from 'lucide-react'
import { PageShell } from '@/components/dashboard/shared/page-shell'

// ─── Placeholder jobs ─────────────────────────────────────────────────────────
const PLACEHOLDER_JOBS = [
    {
        id: 'job-1',
        title: 'Senior Software Engineer',
        department: 'Engineering',
        location: 'Remote',
        status: 'active' as const,
        candidates: 24,
        screened: 18,
        scheduled: 6,
        createdAt: '2 days ago',
    },
    {
        id: 'job-2',
        title: 'Product Manager',
        department: 'Product',
        location: 'New York, NY',
        status: 'active' as const,
        candidates: 31,
        screened: 22,
        scheduled: 4,
        createdAt: '5 days ago',
    },
    {
        id: 'job-3',
        title: 'UX Designer',
        department: 'Design',
        location: 'San Francisco, CA',
        status: 'paused' as const,
        candidates: 17,
        screened: 10,
        scheduled: 2,
        createdAt: '1 week ago',
    },
    {
        id: 'job-4',
        title: 'Data Analyst',
        department: 'Data',
        location: 'Remote',
        status: 'active' as const,
        candidates: 9,
        screened: 4,
        scheduled: 1,
        createdAt: '2 weeks ago',
    },
    {
        id: 'job-5',
        title: 'Sales Development Representative',
        department: 'Sales',
        location: 'Chicago, IL',
        status: 'closed' as const,
        candidates: 42,
        screened: 38,
        scheduled: 12,
        createdAt: '1 month ago',
    },
]

const STATUS_STYLES = {
    active: {
        label: 'Active',
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        dot: 'bg-emerald-400',
    },
    paused: {
        label: 'Paused',
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        dot: 'bg-amber-400',
    },
    closed: {
        label: 'Closed',
        bg: 'bg-[#F3F4F6]',
        text: 'text-[#6B7280]',
        dot: 'bg-[#9CA3AF]',
    },
}

export default async function JobsPage() {
    const { userId } = await auth()
    if (!userId) redirect('/sign-in')

    const activeCount = PLACEHOLDER_JOBS.filter(j => j.status === 'active').length
    const totalCandidates = PLACEHOLDER_JOBS.reduce((s, j) => s + j.candidates, 0)

    return (
        <PageShell
            title="Jobs"
            subtitle={`${activeCount} active · ${PLACEHOLDER_JOBS.length} total`}
            cta={
                <Link
                    href="/dashboard/jobs/new"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-white
            px-5 py-2.5 rounded-xl hover:opacity-90 transition-all"
                    style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                >
                    <Plus className="w-4 h-4" />
                    New Job
                </Link>
            }
        >
            {/* ── Summary stats ─────────────────────────────────────────────── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: 'Total Jobs', value: PLACEHOLDER_JOBS.length, color: 'text-[#6C47FF]', bg: 'bg-[#EEF0FF]' },
                    { label: 'Active', value: activeCount, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Total Candidates', value: totalCandidates, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Interviews Booked', value: PLACEHOLDER_JOBS.reduce((s, j) => s + j.scheduled, 0), color: 'text-amber-600', bg: 'bg-amber-50' },
                ].map((s) => (
                    <div key={s.label} className="bg-white rounded-2xl border border-[#E5E7EB] p-5"
                        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                        <p className="text-xs text-[#9CA3AF] font-medium mb-2">{s.label}</p>
                        <p className={`text-3xl font-extrabold ${s.color}`}>{s.value}</p>
                    </div>
                ))}
            </div>

            {/* ── Filters + search ──────────────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                    <input
                        type="text"
                        placeholder="Search jobs…"
                        className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-[#E5E7EB]
              rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6C47FF]/20
              focus:border-[#6C47FF] transition-all placeholder:text-[#9CA3AF]"
                    />
                </div>
                <button className="inline-flex items-center gap-2 text-sm font-medium
          text-[#374151] bg-white border border-[#E5E7EB] px-4 py-2.5 rounded-xl
          hover:border-[#6C47FF] hover:text-[#6C47FF] transition-all">
                    <Filter className="w-4 h-4" />
                    Filter
                </button>
            </div>

            {/* ── Jobs list ─────────────────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>

                {/* Table header */}
                <div className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-4 px-6 py-3
          border-b border-[#F3F4F6] bg-[#F9FAFB]">
                    {['Job', 'Status', 'Candidates', 'Screened', ''].map((h, i) => (
                        <p key={i} className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wide">
                            {h}
                        </p>
                    ))}
                </div>

                {/* Rows */}
                {PLACEHOLDER_JOBS.map((job, idx) => {
                    const style = STATUS_STYLES[job.status]
                    return (
                        <div
                            key={job.id}
                            className={`grid grid-cols-[1fr_auto_auto_auto_auto] gap-4 items-center
                px-6 py-4 hover:bg-[#F9FAFB] transition-colors duration-150
                ${idx < PLACEHOLDER_JOBS.length - 1 ? 'border-b border-[#F3F4F6]' : ''}`}
                        >
                            {/* Job info */}
                            <div className="min-w-0">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-[#EEF0FF] flex items-center justify-center shrink-0">
                                        <Briefcase className="w-4 h-4 text-[#6C47FF]" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-[#111827] text-sm truncate">{job.title}</p>
                                        <div className="flex items-center gap-3 mt-0.5">
                                            <span className="flex items-center gap-1 text-xs text-[#9CA3AF]">
                                                <Briefcase className="w-3 h-3" />{job.department}
                                            </span>
                                            <span className="flex items-center gap-1 text-xs text-[#9CA3AF]">
                                                <MapPin className="w-3 h-3" />{job.location}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Status badge */}
                            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full
                text-xs font-semibold ${style.bg} ${style.text}`}>
                                <div className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                                {style.label}
                            </div>

                            {/* Candidates */}
                            <div className="flex items-center gap-1.5 text-sm text-[#374151]">
                                <Users className="w-3.5 h-3.5 text-[#9CA3AF]" />
                                {job.candidates}
                            </div>

                            {/* Screened */}
                            <div className="flex items-center gap-1.5 text-sm text-[#374151]">
                                <CalendarCheck className="w-3.5 h-3.5 text-[#9CA3AF]" />
                                {job.screened}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/dashboard/jobs/${job.id}`}
                                    className="text-xs font-semibold text-[#6C47FF] hover:text-[#5835EE]
                    px-3 py-1.5 rounded-lg hover:bg-[#EEF0FF] transition-all"
                                >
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