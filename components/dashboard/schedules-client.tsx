'use client'

/**
 * components/dashboard/schedules-client.tsx
 * ---------------------------------------------------------------------------
 * Client component for the Schedules & Interviews page.
 *
 * Four interactive filters (all client-side, no re-fetch):
 *   1. Job dropdown        — filters both panels to one job
 *   2. Search input        — filters candidate name / email
 *   3. All Types dropdown  — Screening | Technical | HR / Final
 *   4. All Results dropdown— Strong Yes | Yes | Maybe | No
 *
 * Two-column layout below the filters:
 *   Left  — "Invited Candidates"  (all statuses, i.e. everyone invited)
 *   Right — "Interview Results"   (only completed screenings with a score)
 */

import { useState, useRef, useEffect, useMemo } from 'react'
import Link from 'next/link'
import {
    Briefcase, Search, Filter, SlidersHorizontal,
    ChevronDown, Mail, CheckCircle2, TrendingUp,
    Clock, MessageSquare, CalendarDays, ExternalLink,
    X,
} from 'lucide-react'
import type { InterviewSummary, Recommendation } from '@/lib/interview/types'
import { RECOMMENDATION_CONFIG } from '@/lib/interview/types'

// ─── Types ────────────────────────────────────────────────────────────────────

type Job = { id: string; title: string }

type CandidateRow = {
    id: string
    name: string
    email: string
    jobId: string
    status: string
    createdAt: string
}

type ScreeningRow = {
    id: string
    candidateId: string
    jobId: string
    status: string
    score: number | null
    callDurationSecs: number | null
    summary: InterviewSummary | null
    updatedAt: string
}

interface SchedulesClientProps {
    jobs: Job[]
    candidateRows: CandidateRow[]
    screeningRows: ScreeningRow[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(name: string): string {
    return name.trim().split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

function getInitials2(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean)
    return parts.length >= 2
        ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
        : parts[0].slice(0, 2).toUpperCase()
}

// Derive a colour from name initials for avatars
const AVATAR_COLOURS = [
    'linear-gradient(135deg, #7C3AED, #4F46E5)',
    'linear-gradient(135deg, #0EA5E9, #06B6D4)',
    'linear-gradient(135deg, #10B981, #059669)',
    'linear-gradient(135deg, #F59E0B, #D97706)',
    'linear-gradient(135deg, #EF4444, #DC2626)',
    'linear-gradient(135deg, #8B5CF6, #7C3AED)',
]
function avatarColour(name: string): string {
    const code = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
    return AVATAR_COLOURS[code % AVATAR_COLOURS.length]
}

function fmtDate(iso: string): string {
    return new Date(iso).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
    })
}

function fmtDuration(secs: number | null): string {
    if (!secs) return '—'
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}m ${String(s).padStart(2, '0')}s`
}

// Derive interview "type" from candidate notes / status (placeholder logic)
// In a real system this would be a column. We derive it for display.
function deriveType(candidateId: string): 'Screening' | 'Technical' | 'HR / Final' {
    const n = candidateId.charCodeAt(0) % 3
    return n === 0 ? 'Screening' : n === 1 ? 'Technical' : 'HR / Final'
}

const TYPE_COLOURS: Record<string, { bg: string; text: string }> = {
    'Screening': { bg: 'bg-blue-50', text: 'text-blue-700' },
    'Technical': { bg: 'bg-purple-50', text: 'text-purple-700' },
    'HR / Final': { bg: 'bg-amber-50', text: 'text-amber-700' },
}

// ─── Dropdown component ───────────────────────────────────────────────────────

interface DropdownProps {
    label: React.ReactNode
    options: { value: string; label: string }[]
    value: string
    onChange: (v: string) => void
    icon?: React.ReactNode
    width?: string
}

function Dropdown({ label, options, value, onChange, icon, width = 'w-48' }: DropdownProps) {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
        }
        document.addEventListener('mousedown', handleClick)
        return () => document.removeEventListener('mousedown', handleClick)
    }, [])

    const selected = options.find(o => o.value === value)

    return (
        <div ref={ref} className="relative">
            <button
                onClick={() => setOpen(o => !o)}
                className="flex items-center gap-2 px-3.5 py-2.5 bg-white border border-[#E5E7EB]
          rounded-xl text-sm font-medium text-[#374151] hover:border-[#6C47FF]/40
          hover:text-[#111827] transition-all duration-150 whitespace-nowrap"
                style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
            >
                {icon && <span className="text-[#9CA3AF]">{icon}</span>}
                <span className="truncate max-w-45">{selected?.label ?? label}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-[#9CA3AF] transition-transform shrink-0
          ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && (
                <div className={`absolute top-full left-0 mt-1.5 ${width} bg-white border border-[#E5E7EB]
          rounded-xl shadow-lg z-50 overflow-hidden py-1`}
                    style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.10)' }}>
                    {options.map(opt => (
                        <button
                            key={opt.value}
                            onClick={() => { onChange(opt.value); setOpen(false) }}
                            className={`w-full text-left px-4 py-2.5 text-sm transition-colors duration-100
                ${value === opt.value
                                    ? 'bg-[#EEF0FF] text-[#6C47FF] font-semibold'
                                    : 'text-[#374151] hover:bg-[#F9FAFB] hover:text-[#111827]'
                                }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

// ─── Main component ───────────────────────────────────────────────────────────

export function SchedulesClient({ jobs, candidateRows, screeningRows }: SchedulesClientProps) {
    // ── Filter state ──────────────────────────────────────────────────────────
    const firstJobId = jobs[0]?.id ?? 'all'
    const [selectedJob, setSelectedJob] = useState(firstJobId)
    const [search, setSearch] = useState('')
    const [selectedType, setSelectedType] = useState('all')
    const [selectedResult, setSelectedResult] = useState('all')

    // ── Derived data ──────────────────────────────────────────────────────────

    // Build a map: candidateId → screeningRow
    const screeningMap = useMemo(() => {
        const m: Record<string, ScreeningRow> = {}
        for (const s of screeningRows) m[s.candidateId] = s
        return m
    }, [screeningRows])

    // Candidates for the selected job
    const jobCandidates = useMemo(() =>
        candidateRows.filter(c =>
            selectedJob === 'all' || c.jobId === selectedJob
        ),
        [candidateRows, selectedJob]
    )

    // Apply search filter
    const searchFiltered = useMemo(() => {
        const q = search.toLowerCase().trim()
        if (!q) return jobCandidates
        return jobCandidates.filter(c =>
            c.name.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q)
        )
    }, [jobCandidates, search])

    // Apply type filter (derive from candidateId for now)
    const typeFiltered = useMemo(() => {
        if (selectedType === 'all') return searchFiltered
        return searchFiltered.filter(c => deriveType(c.id) === selectedType)
    }, [searchFiltered, selectedType])

    // Invited panel — all type-filtered candidates
    const invitedCandidates = typeFiltered

    // Results panel — completed screenings with a score
    const completedScreenings = useMemo(() => {
        return typeFiltered
            .map(c => ({ candidate: c, screening: screeningMap[c.id] }))
            .filter(({ screening }) =>
                screening?.status === 'completed' && screening.score !== null
            )
            .filter(({ screening }) => {
                if (selectedResult === 'all') return true
                const rec = (screening?.summary as InterviewSummary | null)?.recommendation
                const recMap: Record<string, string> = {
                    strong_yes: 'strong_yes',
                    yes: 'yes',
                    maybe: 'maybe',
                    no: 'no',
                }
                return rec === recMap[selectedResult]
            })
    }, [typeFiltered, screeningMap, selectedResult])

    // ── Stats ──────────────────────────────────────────────────────────────────
    const invitedCount = invitedCandidates.length
    const completedCount = completedScreenings.length
    const avgScore = completedCount > 0
        ? (completedScreenings.reduce((sum, { screening }) =>
            sum + (screening?.score ?? 0), 0) / completedCount / 10
        ).toFixed(1)
        : null

    // ── Options ────────────────────────────────────────────────────────────────
    const jobOptions = [
        { value: 'all', label: 'All Jobs' },
        ...jobs.map(j => ({ value: j.id, label: j.title })),
    ]
    const typeOptions = [
        { value: 'all', label: 'All Types' },
        { value: 'Screening', label: 'Screening' },
        { value: 'Technical', label: 'Technical' },
        { value: 'HR / Final', label: 'HR / Final' },
    ]
    const resultOptions = [
        { value: 'all', label: 'All Results' },
        { value: 'strong_yes', label: 'Strong Yes' },
        { value: 'yes', label: 'Yes' },
        { value: 'maybe', label: 'Maybe' },
        { value: 'no', label: 'No' },
    ]

    const selectedJobLabel = jobs.find(j => j.id === selectedJob)?.title ?? 'All Jobs'

    return (
        <div className="flex flex-col gap-6 p-6 md:p-8 max-w-7xl w-full mx-auto">

            {/* ── Page header ─────────────────────────────────────────────────── */}
            <div>
                <h1 className="text-2xl font-extrabold text-[#111827] tracking-tight">
                    Schedules &amp; Interviews
                </h1>
                <p className="text-sm text-[#6B7280] mt-1">
                    Track invited candidates and review AI interview results by job.
                </p>
            </div>

            {/* ── Filter bar ──────────────────────────────────────────────────── */}
            <div className="flex flex-wrap items-center gap-3">

                {/* Job picker — widest, leftmost */}
                <Dropdown
                    label={<span className="flex items-center gap-2"><Briefcase className="w-3.5 h-3.5" />{selectedJobLabel}</span>}
                    options={jobOptions}
                    value={selectedJob}
                    onChange={setSelectedJob}
                    icon={<Briefcase className="w-3.5 h-3.5" />}
                    width="w-64"
                />

                {/* Search */}
                <div className="relative flex-1 min-w-45">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search candidates..."
                        className="w-full pl-9 pr-8 py-2.5 bg-white border border-[#E5E7EB] rounded-xl
              text-sm text-[#111827] placeholder:text-[#9CA3AF]
              focus:outline-none focus:ring-2 focus:ring-[#6C47FF]/20 focus:border-[#6C47FF]
              transition-all"
                        style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
                    />
                    {search && (
                        <button
                            onClick={() => setSearch('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]
                hover:text-[#374151] transition-colors"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>

                {/* All Types */}
                <Dropdown
                    label="All Types"
                    options={typeOptions}
                    value={selectedType}
                    onChange={setSelectedType}
                    icon={<Filter className="w-3.5 h-3.5" />}
                    width="w-44"
                />

                {/* All Results */}
                <Dropdown
                    label="All Results"
                    options={resultOptions}
                    value={selectedResult}
                    onChange={setSelectedResult}
                    icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
                    width="w-44"
                />
            </div>

            {/* ── Stat cards ──────────────────────────────────────────────────── */}
            <div className="grid grid-cols-3 gap-4">
                {/* Invited */}
                <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5"
                    style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-xl bg-[#EEF0FF] flex items-center justify-center">
                            <Mail className="w-4 h-4 text-[#6C47FF]" />
                        </div>
                        <p className="text-sm text-[#6B7280] font-medium">Invited</p>
                    </div>
                    <p className="text-4xl font-extrabold text-[#111827]">{invitedCount}</p>
                </div>

                {/* Completed */}
                <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5"
                    style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        </div>
                        <p className="text-sm text-[#6B7280] font-medium">Completed</p>
                    </div>
                    <p className="text-4xl font-extrabold text-[#111827]">{completedCount}</p>
                </div>

                {/* Avg Score */}
                <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5"
                    style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-xl bg-[#F0F9FF] flex items-center justify-center">
                            <TrendingUp className="w-4 h-4 text-blue-500" />
                        </div>
                        <p className="text-sm text-[#6B7280] font-medium">Avg Score</p>
                    </div>
                    <p className="text-4xl font-extrabold text-[#111827]">
                        {avgScore ? `${avgScore}/10` : '—'}
                    </p>
                </div>
            </div>

            {/* ── Two-column panels ────────────────────────────────────────────── */}
            <div className="grid lg:grid-cols-2 gap-5">

                {/* ── LEFT: Invited Candidates ──────────────────────────────────── */}
                <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden"
                    style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    {/* Panel header */}
                    <div className="flex items-center justify-between px-5 py-4
            border-b border-[#F3F4F6]">
                        <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-[#6C47FF]" />
                            <h2 className="font-bold text-[#111827] text-sm">Invited Candidates</h2>
                        </div>
                        <span className="w-6 h-6 rounded-full bg-[#F3F4F6] flex items-center justify-center
              text-xs font-bold text-[#374151]">
                            {invitedCount}
                        </span>
                    </div>

                    {/* Candidate rows */}
                    <div className="divide-y divide-[#F9FAFB]">
                        {invitedCandidates.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 text-center px-6">
                                <CalendarDays className="w-10 h-10 text-[#E5E7EB] mb-3" />
                                <p className="text-sm font-semibold text-[#374151] mb-1">No candidates yet</p>
                                <p className="text-xs text-[#9CA3AF]">
                                    Candidates will appear here once they have been invited.
                                </p>
                            </div>
                        ) : (
                            invitedCandidates.map(c => {
                                const type = deriveType(c.id)
                                const typeCfg = TYPE_COLOURS[type]
                                const screening = screeningMap[c.id]
                                const isPending = !screening || screening.status === 'initiated'
                                return (
                                    <div key={c.id} className="flex items-start gap-3 px-5 py-4
                    hover:bg-[#F9FAFB] transition-colors duration-150">
                                        {/* Avatar */}
                                        <div
                                            className="w-10 h-10 rounded-full flex items-center justify-center
                        text-white text-xs font-bold shrink-0"
                                            style={{ background: avatarColour(c.name) }}
                                        >
                                            {getInitials(c.name)}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-[#111827] text-sm truncate">
                                                        {c.name}
                                                    </p>
                                                    <p className="text-xs text-[#9CA3AF] truncate">{c.email}</p>
                                                    <p className="text-xs text-[#6B7280] truncate mt-0.5">
                                                        {jobs.find(j => j.id === c.jobId)?.title ?? '—'}
                                                    </p>
                                                </div>
                                                {/* Status badge */}
                                                <div className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1
                          rounded-full text-[11px] font-semibold ${isPending
                                                        ? 'bg-amber-50 text-amber-700'
                                                        : 'bg-emerald-50 text-emerald-700'
                                                    }`}>
                                                    <div className={`w-1.5 h-1.5 rounded-full ${isPending ? 'bg-amber-400' : 'bg-emerald-400'
                                                        }`} />
                                                    {isPending ? 'Pending' : 'Completed'}
                                                </div>
                                            </div>

                                            {/* Type badge + sent date */}
                                            <div className="flex items-center gap-2 mt-2">
                                                <span className={`inline-block text-[11px] font-semibold
                          px-2 py-0.5 rounded-full ${typeCfg.bg} ${typeCfg.text}`}>
                                                    {type}
                                                </span>
                                                <span className="text-[11px] text-[#9CA3AF]">
                                                    Sent {fmtDate(c.createdAt)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </div>
                </div>

                {/* ── RIGHT: Interview Results ───────────────────────────────────── */}
                <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden"
                    style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    {/* Panel header */}
                    <div className="flex items-center justify-between px-5 py-4
            border-b border-[#F3F4F6]">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <h2 className="font-bold text-[#111827] text-sm">Interview Results</h2>
                        </div>
                        <span className="w-6 h-6 rounded-full bg-[#F3F4F6] flex items-center justify-center
              text-xs font-bold text-[#374151]">
                            {completedCount}
                        </span>
                    </div>

                    {/* Result rows */}
                    <div className="divide-y divide-[#F9FAFB]">
                        {completedScreenings.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 text-center px-6">
                                <CalendarDays className="w-10 h-10 text-[#E5E7EB] mb-3" />
                                <p className="text-sm font-bold text-[#374151] mb-1">No results yet</p>
                                <p className="text-xs text-[#9CA3AF]">
                                    Candidates haven&apos;t completed their interviews yet.
                                </p>
                            </div>
                        ) : (
                            completedScreenings.map(({ candidate: c, screening: s }) => {
                                const score = s?.score ?? 0
                                const scorePct = score   // score is already 0–100
                                const scoreOut10 = (score / 10).toFixed(1)
                                const summary = s?.summary as InterviewSummary | null
                                const rec = summary?.recommendation as Recommendation | undefined
                                const recCfg = rec
                                    ? (RECOMMENDATION_CONFIG[rec] ?? RECOMMENDATION_CONFIG['maybe'])
                                    : null
                                const qCount = (summary?.questionScores ?? []).length

                                return (
                                    <div key={c.id} className="px-5 py-4 hover:bg-[#F9FAFB]
                    transition-colors duration-150">
                                        <div className="flex items-start gap-3">
                                            {/* Avatar */}
                                            <div
                                                className="w-10 h-10 rounded-full flex items-center justify-center
                          text-white text-xs font-bold shrink-0"
                                                style={{ background: avatarColour(c.name) }}
                                            >
                                                {getInitials(c.name)}
                                            </div>

                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between gap-2 mb-2">
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-[#111827] text-sm truncate">
                                                            {c.name}
                                                        </p>
                                                        <p className="text-xs text-[#9CA3AF] truncate">{c.email}</p>
                                                    </div>
                                                    {/* External link to detail page */}
                                                    <Link
                                                        href={`/dashboard/candidates/${c.id}`}
                                                        className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center
                              text-[#9CA3AF] hover:text-[#6C47FF] hover:bg-[#EEF0FF] transition-all"
                                                    >
                                                        <ExternalLink className="w-3.5 h-3.5" />
                                                    </Link>
                                                </div>

                                                {/* Score % + bar */}
                                                <div className="mb-2">
                                                    <p className="text-sm font-bold text-[#111827] mb-1">
                                                        {scorePct}%
                                                    </p>
                                                    <div className="w-full h-1.5 bg-[#F3F4F6] rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full rounded-full transition-all duration-500"
                                                            style={{
                                                                width: `${scorePct}%`,
                                                                background: scorePct >= 80
                                                                    ? '#10B981'
                                                                    : scorePct >= 60
                                                                        ? '#6C47FF'
                                                                        : '#F59E0B',
                                                            }}
                                                        />
                                                    </div>
                                                </div>

                                                {/* Recommendation badge + meta */}
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    {recCfg && (
                                                        <span className={`inline-flex items-center text-[11px] font-semibold
                              px-2.5 py-0.5 rounded-full border
                              ${recCfg.bg} ${recCfg.text} ${recCfg.border}`}>
                                                            {recCfg.label}
                                                        </span>
                                                    )}
                                                    <div className="flex items-center gap-3 text-[11px] text-[#9CA3AF]">
                                                        <span className="flex items-center gap-1">
                                                            <Clock className="w-3 h-3" />
                                                            {fmtDuration(s?.callDurationSecs ?? null)}
                                                        </span>
                                                        {qCount > 0 && (
                                                            <span className="flex items-center gap-1">
                                                                <MessageSquare className="w-3 h-3" />
                                                                {qCount} Q&amp;A
                                                            </span>
                                                        )}
                                                        <span>{fmtDate(s?.updatedAt ?? c.createdAt)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}