/**
 * app/(dashboard)/settings/page.tsx
 * ---------------------------------------------------------------------------
 * Account settings — profile, notifications, integrations, and danger zone.
 * Placeholder form — wire to Server Actions + DB in next phase.
 */

import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { syncUser } from '@/lib/actions/sync-user'
import {
    User, Bell, Link2, Shield,
    Mail, Globe, Slack, Chrome,
} from 'lucide-react'
import { PageShell } from '@/components/dashboard/shared/page-shell'

const INTEGRATIONS = [
    { name: 'Greenhouse', logo: '🌿', desc: 'Sync candidates and job postings', connected: false },
    { name: 'Lever', logo: '⚡', desc: 'Import candidates and update pipelines', connected: true },
    { name: 'Slack', logo: '💬', desc: 'Get notifications for screening results', connected: false },
    { name: 'Google Calendar', logo: '📅', desc: 'Auto-schedule interviews on your calendar', connected: true },
    { name: 'Outlook', logo: '📧', desc: 'Schedule interviews via Outlook calendar', connected: false },
    { name: 'Workday', logo: '🏢', desc: 'Push candidate data to your HCM', connected: false },
]

export default async function SettingsPage() {
    const { userId } = await auth()
    if (!userId) redirect('/sign-in')

    const user = await syncUser()

    return (
        <PageShell title="Settings" subtitle="Manage your account, notifications, and integrations">

            {/* ── Profile ───────────────────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                <div className="flex items-center gap-3 px-6 py-4 border-b border-[#F3F4F6] bg-[#F9FAFB]">
                    <div className="w-8 h-8 rounded-lg bg-[#EEF0FF] flex items-center justify-center">
                        <User className="w-4 h-4 text-[#6C47FF]" />
                    </div>
                    <h2 className="font-bold text-[#111827]">Profile</h2>
                </div>
                <div className="p-6 grid sm:grid-cols-2 gap-5">
                    {[
                        { label: 'Full Name', value: user?.name ?? '', placeholder: 'Your full name', type: 'text' },
                        { label: 'Email Address', value: user?.email ?? '', placeholder: 'your@email.com', type: 'email', readonly: true },
                        { label: 'Organisation Name', value: user?.orgName ?? '', placeholder: 'Your company name', type: 'text' },
                    ].map(field => (
                        <div key={field.label} className={field.label === 'Organisation Name' ? 'sm:col-span-2' : ''}>
                            <label className="block text-sm font-semibold text-[#374151] mb-1.5">
                                {field.label}
                                {field.readonly && <span className="ml-2 text-xs text-[#9CA3AF] font-normal">(managed by Clerk)</span>}
                            </label>
                            <input
                                type={field.type}
                                defaultValue={field.value}
                                placeholder={field.placeholder}
                                readOnly={field.readonly}
                                className={`w-full px-4 py-3 text-sm rounded-xl border transition-all
                  placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2
                  focus:ring-[#6C47FF]/20 focus:border-[#6C47FF]
                  ${field.readonly
                                        ? 'bg-[#F3F4F6] border-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
                                        : 'bg-[#F9FAFB] border-[#E5E7EB] focus:bg-white'
                                    }`}
                            />
                        </div>
                    ))}
                    <div className="sm:col-span-2 flex justify-end">
                        <button className="text-sm font-semibold text-white px-5 py-2.5 rounded-xl
              hover:opacity-90 transition-all"
                            style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}>
                            Save Profile
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Notifications ─────────────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                <div className="flex items-center gap-3 px-6 py-4 border-b border-[#F3F4F6] bg-[#F9FAFB]">
                    <div className="w-8 h-8 rounded-lg bg-[#EEF0FF] flex items-center justify-center">
                        <Bell className="w-4 h-4 text-[#6C47FF]" />
                    </div>
                    <h2 className="font-bold text-[#111827]">Notifications</h2>
                </div>
                <div className="p-6 flex flex-col gap-4">
                    {[
                        { label: 'Screening completed', desc: 'Get notified when an AI call finishes', defaultOn: true },
                        { label: 'Interview scheduled', desc: 'Alert when the AI books a next-round interview', defaultOn: true },
                        { label: 'Candidate no-answer', desc: 'Alert when all retry attempts are exhausted', defaultOn: false },
                        { label: 'Weekly pipeline summary', desc: 'Receive a weekly digest of your pipeline', defaultOn: true },
                    ].map(n => (
                        <div key={n.label} className="flex items-center justify-between gap-4
              py-3 border-b border-[#F3F4F6] last:border-0">
                            <div>
                                <p className="text-sm font-semibold text-[#111827]">{n.label}</p>
                                <p className="text-xs text-[#9CA3AF] mt-0.5">{n.desc}</p>
                            </div>
                            {/* Toggle switch */}
                            <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                <input type="checkbox" defaultChecked={n.defaultOn} className="sr-only peer" />
                                <div className="w-10 h-5 bg-[#E5E7EB] peer-checked:bg-[#6C47FF]
                  rounded-full transition-colors duration-200 peer
                  after:content-[''] after:absolute after:top-0.5 after:left-0.5
                  after:bg-white after:rounded-full after:h-4 after:w-4
                  after:transition-all peer-checked:after:translate-x-5" />
                            </label>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Integrations ──────────────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                <div className="flex items-center gap-3 px-6 py-4 border-b border-[#F3F4F6] bg-[#F9FAFB]">
                    <div className="w-8 h-8 rounded-lg bg-[#EEF0FF] flex items-center justify-center">
                        <Link2 className="w-4 h-4 text-[#6C47FF]" />
                    </div>
                    <h2 className="font-bold text-[#111827]">Integrations</h2>
                </div>
                <div className="p-6 grid sm:grid-cols-2 gap-4">
                    {INTEGRATIONS.map(int => (
                        <div key={int.name}
                            className="flex items-center justify-between gap-4 p-4 rounded-xl
                border border-[#E5E7EB] hover:border-[#C7D2FE] transition-all">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-[#F3F4F6] flex items-center justify-center text-lg">
                                    {int.logo}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-[#111827]">{int.name}</p>
                                    <p className="text-[11px] text-[#9CA3AF]">{int.desc}</p>
                                </div>
                            </div>
                            <button className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all
                ${int.connected
                                    ? 'bg-emerald-50 text-emerald-700 hover:bg-red-50 hover:text-red-600'
                                    : 'bg-[#EEF0FF] text-[#6C47FF] hover:bg-[#E0E7FF]'
                                }`}>
                                {int.connected ? 'Connected' : 'Connect'}
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Danger Zone ───────────────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-red-200 overflow-hidden">
                <div className="flex items-center gap-3 px-6 py-4 border-b border-red-100 bg-red-50">
                    <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
                        <Shield className="w-4 h-4 text-red-500" />
                    </div>
                    <h2 className="font-bold text-red-700">Danger Zone</h2>
                </div>
                <div className="p-6 flex flex-col sm:flex-row items-start sm:items-center
          justify-between gap-4">
                    <div>
                        <p className="text-sm font-semibold text-[#111827]">Delete account</p>
                        <p className="text-xs text-[#9CA3AF] mt-0.5">
                            Permanently delete your account and all associated data. This cannot be undone.
                        </p>
                    </div>
                    <button className="text-sm font-semibold text-red-600 px-5 py-2.5 rounded-xl
            border border-red-300 bg-red-50 hover:bg-red-100 transition-all shrink-0">
                        Delete Account
                    </button>
                </div>
            </div>

        </PageShell>
    )
}