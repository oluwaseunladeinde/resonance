/**
 * app/(dashboard)/dashboard/page.tsx
 * Redesigned to match the white/purple light theme from screenshots.
 */

import { syncUser } from '@/lib/actions/sync-user'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import {
    Briefcase, Users, CalendarCheck, TrendingUp,
    Phone, Clock, CheckCircle2, Plus,
} from 'lucide-react'
import Link from 'next/link'

// ─── Static placeholder data ─────────────────────────────────────────────────
// Replace with real DB queries as features are built out.

const stats = [
    {
        label: 'Active Jobs',
        value: '12',
        trend: '+2 from last month',
        icon: Briefcase,
        iconBg: 'bg-blue-50',
        iconColor: 'text-blue-500',
    },
    {
        label: 'Total Candidates',
        value: '248',
        trend: '+34 this week',
        icon: Users,
        iconBg: 'bg-purple-50',
        iconColor: 'text-purple-500',
    },
    {
        label: 'Interviews Scheduled',
        value: '18',
        trend: 'Next 7 days',
        icon: CalendarCheck,
        iconBg: 'bg-emerald-50',
        iconColor: 'text-emerald-500',
    },
    {
        label: 'Screening Rate',
        value: '94%',
        trend: '+5% vs last month',
        icon: TrendingUp,
        iconBg: 'bg-orange-50',
        iconColor: 'text-orange-500',
    },
]

const recentActivity = [
    {
        text: 'AI screened Sarah Johnson for Senior Engineer role',
        time: '2 min ago',
        icon: CheckCircle2,
        iconColor: 'text-emerald-500',
        iconBg: 'bg-emerald-50',
    },
    {
        text: 'Interview scheduled with Mark Davis — Product Manager',
        time: '15 min ago',
        icon: CalendarCheck,
        iconColor: 'text-blue-500',
        iconBg: 'bg-blue-50',
    },
    {
        text: '12 new candidates applied for UX Designer',
        time: '1 hr ago',
        icon: Users,
        iconColor: 'text-purple-500',
        iconBg: 'bg-purple-50',
    },
    {
        text: 'AI call completed for 8 candidates — Frontend Developer',
        time: '3 hr ago',
        icon: Phone,
        iconColor: 'text-orange-500',
        iconBg: 'bg-orange-50',
    },
]

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function DashboardPage() {
    const { userId } = await auth()
    if (!userId) redirect('/sign-in')

    const user = await syncUser();
    console.log({ user });

    return (
        <div className="flex flex-col gap-6 p-6 md:p-8 max-w-7xl w-full mx-auto">

            {/* ── Hero banner ────────────────────────────────────────────────────── */}
            <div
                className="relative rounded-2xl px-8 py-7 overflow-hidden"
                style={{
                    background: 'linear-gradient(135deg, #6C47FF 0%, #4F46E5 50%, #7C3AED 100%)',
                }}
            >
                {/* Subtle decorative circles */}
                <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/5" />
                <div className="absolute -bottom-10 right-20 w-28 h-28 rounded-full bg-white/5" />

                <div className="relative flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-extrabold text-white">
                            Welcome back! 👋
                        </h1>
                        <p className="mt-1 text-purple-200 text-sm md:text-base">
                            Your AI voice agent is active and screening candidates 24/7. Here&apos;s your overview.
                        </p>
                    </div>
                    <Link
                        href="/dashboard/jobs/new"
                        className="hidden sm:inline-flex items-center gap-2 bg-white text-[#6C47FF]
              font-semibold text-sm px-5 py-2.5 rounded-xl
              hover:bg-purple-50 transition-colors duration-200 shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        New Job
                    </Link>
                </div>
            </div>

            {/* ── Stats ──────────────────────────────────────────────────────────── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className="bg-white rounded-2xl p-5 border border-[#E5E7EB] flex flex-col gap-3"
                        style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.06)' }}
                    >
                        <div className="flex items-start justify-between">
                            <p className="text-sm text-[#6B7280]">{stat.label}</p>
                            <div className={`w-9 h-9 rounded-xl ${stat.iconBg} flex items-center justify-center shrink-0`}>
                                <stat.icon className={`w-4 h-4 ${stat.iconColor}`} />
                            </div>
                        </div>
                        <div>
                            <p className="text-3xl font-extrabold text-[#111827]">{stat.value}</p>
                            <p className="text-xs text-[#9CA3AF] mt-1">{stat.trend}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Recent Activity ─────────────────────────────────────────────────── */}
            <div
                className="bg-white rounded-2xl border border-[#E5E7EB] p-6"
                style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.06)' }}
            >
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-base font-bold text-[#111827]">Recent Activity</h2>
                    <Link
                        href="/dashboard/schedules"
                        className="text-sm text-[#6C47FF] font-medium hover:text-[#6C47FF]-hover transition-colors"
                    >
                        View all
                    </Link>
                </div>

                <div className="flex flex-col divide-y divide-[#F3F4F6]">
                    {recentActivity.map((item, i) => (
                        <div key={i} className="flex items-start gap-4 py-3.5 first:pt-0 last:pb-0">
                            <div className={`w-9 h-9 rounded-xl ${item.iconBg} flex items-center justify-center shrink-0 mt-0.5`}>
                                <item.icon className={`w-4 h-4 ${item.iconColor}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-[#111827] leading-snug">{item.text}</p>
                                <div className="flex items-center gap-1.5 mt-1">
                                    <Clock className="w-3 h-3 text-[#9CA3AF]" />
                                    <p className="text-xs text-[#9CA3AF]">{item.time}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    )
}