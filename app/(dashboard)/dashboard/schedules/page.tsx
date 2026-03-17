/**
 * app/(dashboard)/schedules/page.tsx
 * ---------------------------------------------------------------------------
 * Interview schedules — upcoming interviews booked by the AI agent,
 * grouped by date. Includes a calendar-style week strip at the top.
 */

import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import {
    CalendarCheck, Clock, Video, MapPin,
    ExternalLink, ChevronLeft, ChevronRight,
    Users, CheckCircle2, AlertCircle,
} from 'lucide-react'
import { PageShell } from '@/components/dashboard/shared/page-shell'

// ─── Placeholder data ─────────────────────────────────────────────────────────
const TODAY = new Date()

function addDays(d: Date, n: number): Date {
    const r = new Date(d)
    r.setDate(r.getDate() + n)
    return r
}

function fmtDate(d: Date): string {
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

function fmtTime(d: Date): string {
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
}

const INTERVIEWS = [
    {
        id: 'i1',
        candidate: 'Sarah Johnson',
        role: 'Senior Software Engineer',
        date: addDays(TODAY, 0),
        startTime: new Date(TODAY.setHours(10, 0, 0, 0)),
        duration: 45,
        type: 'video' as const,
        meetLink: 'https://meet.google.com/abc-defg-hij',
        status: 'upcoming' as const,
        initials: 'SJ',
    },
    {
        id: 'i2',
        candidate: 'Mark Davis',
        role: 'Product Manager',
        date: addDays(TODAY, 0),
        startTime: new Date(new Date().setHours(14, 30, 0, 0)),
        duration: 60,
        type: 'video' as const,
        meetLink: 'https://meet.google.com/xyz-uvwx-yz',
        status: 'upcoming' as const,
        initials: 'MD',
    },
    {
        id: 'i3',
        candidate: 'Aisha Okonkwo',
        role: 'UX Designer',
        date: addDays(TODAY, 1),
        startTime: new Date(new Date(addDays(TODAY, 1)).setHours(9, 0, 0, 0)),
        duration: 45,
        type: 'video' as const,
        meetLink: 'https://meet.google.com/pqr-stuv-wx',
        status: 'upcoming' as const,
        initials: 'AO',
    },
    {
        id: 'i4',
        candidate: 'James Thornton',
        role: 'Senior Software Engineer',
        date: addDays(TODAY, 1),
        startTime: new Date(new Date(addDays(TODAY, 1)).setHours(11, 30, 0, 0)),
        duration: 45,
        type: 'video' as const,
        meetLink: 'https://meet.google.com/ijk-lmno-pq',
        status: 'upcoming' as const,
        initials: 'JT',
    },
    {
        id: 'i5',
        candidate: 'Priya Mehta',
        role: 'Data Analyst',
        date: addDays(TODAY, 3),
        startTime: new Date(new Date(addDays(TODAY, 3)).setHours(15, 0, 0, 0)),
        duration: 30,
        type: 'video' as const,
        meetLink: 'https://meet.google.com/rst-uvwx-yz',
        status: 'upcoming' as const,
        initials: 'PM',
    },
]

// Group by date label
function groupByDate(interviews: typeof INTERVIEWS) {
    const groups: Record<string, typeof INTERVIEWS> = {}
    for (const interview of interviews) {
        const label = fmtDate(interview.date)
        if (!groups[label]) groups[label] = []
        groups[label].push(interview)
    }
    return groups
}

const STATUS_CONFIG = {
    upcoming: { label: 'Upcoming', bg: 'bg-[#EEF0FF]', text: 'text-[#6C47FF]' },
    completed: { label: 'Completed', bg: 'bg-emerald-50', text: 'text-emerald-700' },
    cancelled: { label: 'Cancelled', bg: 'bg-[#F3F4F6]', text: 'text-[#6B7280]' },
}

export default async function SchedulesPage() {
    const { userId } = await auth()
    if (!userId) redirect('/sign-in')

    const grouped = groupByDate(INTERVIEWS)

    // Week strip dates
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 1))

    return (
        <PageShell
            title="Schedules"
            subtitle={`${INTERVIEWS.length} upcoming interviews`}
        >
            {/* ── Stats ─────────────────────────────────────────────────────── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: 'Today', value: INTERVIEWS.filter(i => fmtDate(i.date) === fmtDate(TODAY)).length, icon: CalendarCheck, color: 'text-[#6C47FF]', bg: 'bg-[#EEF0FF]' },
                    { label: 'This week', value: INTERVIEWS.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Completed', value: 0, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Cancelled', value: 0, icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50' },
                ].map(s => (
                    <div key={s.label} className="bg-white rounded-2xl border border-[#E5E7EB] p-5"
                        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-xs text-[#9CA3AF] font-medium">{s.label}</p>
                            <div className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center`}>
                                <s.icon className={`w-4 h-4 ${s.color}`} />
                            </div>
                        </div>
                        <p className={`text-3xl font-extrabold ${s.color}`}>{s.value}</p>
                    </div>
                ))}
            </div>

            {/* ── Week strip ────────────────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-bold text-[#111827] text-sm">Week View</h2>
                    <div className="flex items-center gap-1">
                        <button className="w-7 h-7 rounded-lg flex items-center justify-center
              text-[#9CA3AF] hover:text-[#374151] hover:bg-[#F3F4F6] transition-all">
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button className="w-7 h-7 rounded-lg flex items-center justify-center
              text-[#9CA3AF] hover:text-[#374151] hover:bg-[#F3F4F6] transition-all">
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-7 gap-2">
                    {weekDays.map((day, i) => {
                        const label = fmtDate(day)
                        const count = INTERVIEWS.filter(iv => fmtDate(iv.date) === label).length
                        const isToday = fmtDate(day) === fmtDate(TODAY)
                        return (
                            <div key={i} className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl
                cursor-pointer transition-all ${isToday
                                    ? 'bg-[#6C47FF] text-white'
                                    : 'hover:bg-[#F3F4F6] text-[#374151]'
                                }`}>
                                <span className={`text-[10px] font-semibold uppercase tracking-wide
                  ${isToday ? 'text-white/80' : 'text-[#9CA3AF]'}`}>
                                    {day.toLocaleDateString('en-US', { weekday: 'short' })}
                                </span>
                                <span className={`text-base font-extrabold ${isToday ? 'text-white' : ''}`}>
                                    {day.getDate()}
                                </span>
                                {count > 0 && (
                                    <div className={`w-4 h-4 rounded-full flex items-center justify-center
                    text-[10px] font-bold ${isToday ? 'bg-white text-[#6C47FF]' : 'bg-[#EEF0FF] text-[#6C47FF]'}`}>
                                        {count}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* ── Interview list grouped by date ────────────────────────────── */}
            <div className="flex flex-col gap-6">
                {Object.entries(grouped).map(([dateLabel, interviews]) => (
                    <div key={dateLabel}>
                        {/* Date header */}
                        <div className="flex items-center gap-3 mb-3">
                            <h3 className="text-sm font-bold text-[#111827]">
                                {dateLabel === fmtDate(TODAY) ? `Today · ${dateLabel}` : dateLabel}
                            </h3>
                            <div className="flex-1 h-px bg-[#E5E7EB]" />
                            <span className="text-xs text-[#9CA3AF]">{interviews.length} interview{interviews.length !== 1 ? 's' : ''}</span>
                        </div>

                        {/* Interview cards */}
                        <div className="flex flex-col gap-3">
                            {interviews.map(iv => {
                                const cfg = STATUS_CONFIG[iv.status]
                                return (
                                    <div key={iv.id}
                                        className="bg-white rounded-2xl border border-[#E5E7EB] p-5
                      hover:border-[#C7D2FE] transition-all duration-200"
                                        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                                        <div className="flex items-start justify-between gap-4">

                                            {/* Left: avatar + info */}
                                            <div className="flex items-start gap-3 min-w-0">
                                                <div
                                                    className="w-10 h-10 rounded-full flex items-center justify-center
                            text-white text-xs font-bold shrink-0"
                                                    style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                                                >
                                                    {iv.initials}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-[#111827] text-sm">{iv.candidate}</p>
                                                    <p className="text-xs text-[#9CA3AF] truncate">{iv.role}</p>
                                                    <div className="flex flex-wrap items-center gap-3 mt-2">
                                                        <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                                                            <Clock className="w-3.5 h-3.5 text-[#9CA3AF]" />
                                                            {fmtTime(iv.startTime)} · {iv.duration} min
                                                        </span>
                                                        <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                                                            <Video className="w-3.5 h-3.5 text-[#9CA3AF]" />
                                                            Video call
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Right: status + actions */}
                                            <div className="flex flex-col items-end gap-2 shrink-0">
                                                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1
                          rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
                                                    {cfg.label}
                                                </div>
                                                <a
                                                    href={iv.meetLink}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 text-xs font-semibold
                            text-white px-3 py-1.5 rounded-lg hover:opacity-90 transition-all"
                                                    style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                                                >
                                                    <Video className="w-3 h-3" />
                                                    Join
                                                    <ExternalLink className="w-3 h-3" />
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                ))}

                {Object.keys(grouped).length === 0 && (
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-12 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-[#EEF0FF] flex items-center justify-center mx-auto mb-4">
                            <CalendarCheck className="w-7 h-7 text-[#6C47FF]" />
                        </div>
                        <h3 className="text-lg font-bold text-[#111827] mb-2">No interviews scheduled</h3>
                        <p className="text-sm text-[#6B7280] max-w-xs mx-auto">
                            Once candidates complete their AI screening, interviews will be automatically booked here.
                        </p>
                    </div>
                )}
            </div>
        </PageShell>
    )
}