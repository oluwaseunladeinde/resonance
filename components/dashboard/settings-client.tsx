'use client'

/**
 * components/dashboard/settings-client.tsx
 * ---------------------------------------------------------------------------
 * 5-tab settings page. Each tab manages its own local state, validated
 * and saved independently via PUT /api/settings. A toast confirms saves.
 *
 * Tabs:
 *  1. Interview   — question counts, duration, toggles, silence timeout
 *  2. AI Prompt   — interviewer name, tone, custom prompts per interview type
 *  3. Email       — company branding, sender, subject, body intro, expiry
 *  4. Notifications — email alerts, digest, low-score threshold
 *  5. Company     — name, industry, size, location, currency, timezone
 */

import { useState, useCallback } from 'react'
import {
    Mic, Bot, Mail, Bell, Building2,
    CheckCircle2, AlertCircle, Loader2,
    ChevronDown, Info,
} from 'lucide-react'
import type {
    InterviewSettings, AIPromptSettings,
    EmailSettings, NotificationSettings, CompanyProfile,
} from '@/lib/settings/types'
import { PageShell } from '@/components/dashboard/shared/page-shell'

// ─── Props ────────────────────────────────────────────────────────────────────

interface SettingsClientProps {
    initialSettings: {
        interview: InterviewSettings
        aiPrompt: AIPromptSettings
        email: EmailSettings
        notifications: NotificationSettings
        company: CompanyProfile
    }
    userEmail: string
    userName: string
}

// ─── Shared UI primitives ─────────────────────────────────────────────────────

function SectionCard({ children }: { children: React.ReactNode }) {
    return (
        <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden"
            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            {children}
        </div>
    )
}

function SectionHeader({ icon: Icon, title, desc }: {
    icon: React.ElementType
    title: string
    desc?: string
}) {
    return (
        <div className="flex items-center gap-3 px-6 py-4 border-b border-[#F3F4F6] bg-[#F9FAFB]">
            <div className="w-8 h-8 rounded-lg bg-[#EEF0FF] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-[#6C47FF]" />
            </div>
            <div>
                <p className="font-bold text-[#111827] text-sm">{title}</p>
                {desc && <p className="text-xs text-[#9CA3AF] mt-0.5">{desc}</p>}
            </div>
        </div>
    )
}

function FieldRow({ label, desc, children }: {
    label: string
    desc?: string
    children: React.ReactNode
}) {
    return (
        <div className="flex items-start justify-between gap-6 py-4 border-b border-[#F9FAFB] last:border-0">
            <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#111827]">{label}</p>
                {desc && <p className="text-xs text-[#9CA3AF] mt-0.5 leading-relaxed">{desc}</p>}
            </div>
            <div className="shrink-0">{children}</div>
        </div>
    )
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <button
            type="button"
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200
        focus:outline-none focus:ring-2 focus:ring-[#6C47FF]/30
        ${checked ? 'bg-[#6C47FF]' : 'bg-[#E5E7EB]'}`}
        >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200
        ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
    )
}

function Input({ value, onChange, placeholder, type = 'text', readOnly }: {
    value: string | number
    onChange?: (v: string) => void
    placeholder?: string
    type?: string
    readOnly?: boolean
}) {
    return (
        <input
            type={type}
            value={value}
            readOnly={readOnly}
            onChange={e => onChange?.(e.target.value)}
            placeholder={placeholder}
            className={`w-full px-3.5 py-2.5 text-sm rounded-xl border transition-all
        placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2
        focus:ring-[#6C47FF]/20 focus:border-[#6C47FF]
        ${readOnly
                    ? 'bg-[#F3F4F6] border-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
                    : 'bg-[#F9FAFB] border-[#E5E7EB] focus:bg-white text-[#111827]'
                }`}
        />
    )
}

function Select({ value, onChange, options }: {
    value: string
    onChange: (v: string) => void
    options: { value: string; label: string }[]
}) {
    return (
        <div className="relative">
            <select
                value={value}
                onChange={e => onChange(e.target.value)}
                className="appearance-none w-full pl-3.5 pr-8 py-2.5 text-sm rounded-xl border
          border-[#E5E7EB] bg-[#F9FAFB] text-[#111827] focus:outline-none
          focus:ring-2 focus:ring-[#6C47FF]/20 focus:border-[#6C47FF]
          focus:bg-white transition-all cursor-pointer"
            >
                {options.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4
        text-[#9CA3AF] pointer-events-none" />
        </div>
    )
}

function Textarea({ value, onChange, placeholder, rows = 3 }: {
    value: string
    onChange: (v: string) => void
    placeholder?: string
    rows?: number
}) {
    return (
        <textarea
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
            rows={rows}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E7EB]
        bg-[#F9FAFB] text-[#111827] placeholder:text-[#9CA3AF] resize-none
        focus:outline-none focus:ring-2 focus:ring-[#6C47FF]/20
        focus:border-[#6C47FF] focus:bg-white transition-all"
        />
    )
}

function NumberInput({ value, onChange, min = 1, max = 100 }: {
    value: number
    onChange: (v: number) => void
    min?: number
    max?: number
}) {
    return (
        <input
            type="number"
            value={value}
            min={min}
            max={max}
            onChange={e => {
                const n = parseInt(e.target.value, 10)
                if (!isNaN(n) && n >= min && n <= max) onChange(n)
            }}
            className="w-20 text-center px-2 py-2 text-sm rounded-xl border border-[#E5E7EB]
        bg-[#F9FAFB] text-[#111827] font-semibold
        focus:outline-none focus:ring-2 focus:ring-[#6C47FF]/20 focus:border-[#6C47FF]
        focus:bg-white transition-all"
        />
    )
}

// ─── Toast ────────────────────────────────────────────────────────────────────

function Toast({ message, type }: { message: string; type: 'success' | 'error' }) {
    return (
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5
      px-5 py-3 rounded-xl shadow-xl text-sm font-semibold text-white
      animate-in slide-in-from-bottom-4 duration-300
      ${type === 'success' ? 'bg-emerald-600' : 'bg-red-500'}`}>
            {type === 'success'
                ? <CheckCircle2 className="w-4 h-4" />
                : <AlertCircle className="w-4 h-4" />
            }
            {message}
        </div>
    )
}

// ─── Save button + hook ───────────────────────────────────────────────────────

function useSave(tabKey: string) {
    const [saving, setSaving] = useState(false)
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

    const save = useCallback(async (data: object) => {
        setSaving(true)
        setToast(null)
        try {
            const res = await fetch('/api/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ [tabKey]: data }),
            })
            if (!res.ok) throw new Error('save failed')
            setToast({ message: 'Settings saved successfully', type: 'success' })
        } catch {
            setToast({ message: 'Failed to save. Please try again.', type: 'error' })
        } finally {
            setSaving(false)
            setTimeout(() => setToast(null), 3000)
        }
    }, [tabKey])

    return { saving, toast, save }
}

function SaveButton({ saving, onClick }: { saving: boolean; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            disabled={saving}
            className="flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5
        rounded-xl hover:opacity-90 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
        >
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Saving…</> : 'Save Changes'}
        </button>
    )
}

// ─── Tab definitions ──────────────────────────────────────────────────────────

const TABS = [
    { id: 'interview', label: 'Interview', icon: Mic },
    { id: 'aiPrompt', label: 'AI Prompt', icon: Bot },
    { id: 'email', label: 'Email & Invite', icon: Mail },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'company', label: 'Company', icon: Building2 },
] as const

type TabId = typeof TABS[number]['id']

// ─── Individual tab panels ─────────────────────────────────────────────────────

function InterviewTab({ initial }: { initial: InterviewSettings }) {
    const [s, setS] = useState(initial)
    const { saving, toast, save } = useSave('interview')

    return (
        <div className="flex flex-col gap-5">
            {toast && <Toast {...toast} />}

            {/* Question counts */}
            <SectionCard>
                <SectionHeader icon={Mic} title="Questions Per Interview Type"
                    desc="How many questions the AI asks per session type" />
                <div className="px-6 py-4 flex flex-col gap-0">
                    {([
                        ['screening', 'Screening interviews', 'Initial filter calls — keep them concise'],
                        ['technical', 'Technical interviews', 'Deep-dive role-specific questions'],
                        ['hr', 'HR / Final interviews', 'Culture fit and offer-stage calls'],
                    ] as const).map(([key, label, desc]) => (
                        <FieldRow key={key} label={label} desc={desc}>
                            <div className="flex items-center gap-3">
                                <input
                                    type="range" min={3} max={15}
                                    value={s.questionCounts[key]}
                                    onChange={e => setS(prev => ({
                                        ...prev,
                                        questionCounts: { ...prev.questionCounts, [key]: +e.target.value }
                                    }))}
                                    className="w-28 accent-[#6C47FF]"
                                />
                                <NumberInput
                                    value={s.questionCounts[key]} min={3} max={15}
                                    onChange={v => setS(prev => ({
                                        ...prev,
                                        questionCounts: { ...prev.questionCounts, [key]: v }
                                    }))}
                                />
                            </div>
                        </FieldRow>
                    ))}
                </div>
            </SectionCard>

            {/* Session controls */}
            <SectionCard>
                <SectionHeader icon={Mic} title="Session Controls"
                    desc="How the AI manages each interview session" />
                <div className="px-6 py-4 flex flex-col gap-0">
                    <FieldRow label="Interview duration limit"
                        desc="Maximum minutes per session before auto-ending">
                        <div className="flex items-center gap-2">
                            <NumberInput value={s.durationLimitMins} min={5} max={120}
                                onChange={v => setS(p => ({ ...p, durationLimitMins: v }))} />
                            <span className="text-sm text-[#9CA3AF]">mins</span>
                        </div>
                    </FieldRow>
                    <FieldRow label="Silence timeout"
                        desc="Seconds to wait for a response before moving on">
                        <div className="flex items-center gap-2">
                            <NumberInput value={s.silenceTimeoutSecs} min={5} max={60}
                                onChange={v => setS(p => ({ ...p, silenceTimeoutSecs: v }))} />
                            <span className="text-sm text-[#9CA3AF]">secs</span>
                        </div>
                    </FieldRow>
                    <FieldRow label="Auto-end after last question"
                        desc="Automatically close the session when all questions are done">
                        <Toggle checked={s.autoEndAfterLastQuestion}
                            onChange={v => setS(p => ({ ...p, autoEndAfterLastQuestion: v }))} />
                    </FieldRow>
                    <FieldRow label="Allow candidate to skip questions"
                        desc='Candidate can say "skip" to move to the next question'>
                        <Toggle checked={s.allowCandidateSkip}
                            onChange={v => setS(p => ({ ...p, allowCandidateSkip: v }))} />
                    </FieldRow>
                </div>
            </SectionCard>

            <div className="flex justify-end">
                <SaveButton saving={saving} onClick={() => save(s)} />
            </div>
        </div>
    )
}

function AIPromptTab({ initial }: { initial: AIPromptSettings }) {
    const [s, setS] = useState(initial)
    const { saving, toast, save } = useSave('aiPrompt')
    const set = (k: keyof AIPromptSettings) => (v: string) =>
        setS(p => ({ ...p, [k]: v }))

    return (
        <div className="flex flex-col gap-5">
            {toast && <Toast {...toast} />}

            <SectionCard>
                <SectionHeader icon={Bot} title="Interviewer Identity"
                    desc="How the AI presents itself to candidates" />
                <div className="px-6 py-4 flex flex-col gap-0">
                    <FieldRow label="AI Interviewer Name"
                        desc='Name shown to candidates, e.g. "Alex" or "Jordan"'>
                        <div className="w-52">
                            <Input value={s.interviewerName} onChange={set('interviewerName')}
                                placeholder='e.g. "Alex"' />
                        </div>
                    </FieldRow>
                    <FieldRow label="Interview Tone"
                        desc="Adjusts how the AI phrases questions and evaluates answers">
                        <div className="w-52">
                            <Select value={s.interviewTone} onChange={v => setS(p => ({ ...p, interviewTone: v as AIPromptSettings['interviewTone'] }))}
                                options={[
                                    { value: 'professional', label: 'Professional' },
                                    { value: 'friendly', label: 'Friendly' },
                                    { value: 'formal', label: 'Formal' },
                                    { value: 'conversational', label: 'Conversational' },
                                ]} />
                        </div>
                    </FieldRow>
                </div>
            </SectionCard>

            <SectionCard>
                <SectionHeader icon={Bot} title="Custom AI Prompts"
                    desc="Override the default evaluation instructions. Leave blank to use defaults." />
                <div className="px-6 py-5 flex flex-col gap-5">
                    {([
                        ['customSystemPrompt', 'Global System Prompt', 'Applied to all interviews — sets the evaluation persona'],
                        ['screeningPrompt', 'Screening Interview Prompt', 'Extra instructions for screening calls only'],
                        ['technicalPrompt', 'Technical Interview Prompt', 'Extra instructions for technical deep-dives'],
                        ['hrPrompt', 'HR / Final Interview Prompt', 'Extra instructions for HR and final round calls'],
                    ] as const).map(([key, label, desc]) => (
                        <div key={key}>
                            <label className="block text-sm font-semibold text-[#374151] mb-1">
                                {label}
                            </label>
                            <p className="text-xs text-[#9CA3AF] mb-2">{desc}</p>
                            <Textarea value={s[key]} onChange={set(key)} rows={3}
                                placeholder={`Leave blank to use the default Resonance ${label.toLowerCase()}…`} />
                        </div>
                    ))}
                    <div>
                        <label className="block text-sm font-semibold text-[#374151] mb-1">
                            Closing Message
                        </label>
                        <p className="text-xs text-[#9CA3AF] mb-2">
                            What the AI says at the end of every interview. Leave blank for the default.
                        </p>
                        <Textarea value={s.closingMessage} onChange={set('closingMessage')} rows={2}
                            placeholder='e.g. "Thank you so much for your time today. We will be in touch very soon!"' />
                    </div>
                </div>
            </SectionCard>

            <div className="flex justify-end">
                <SaveButton saving={saving} onClick={() => save(s)} />
            </div>
        </div>
    )
}

function EmailTab({ initial }: { initial: EmailSettings }) {
    const [s, setS] = useState(initial)
    const { saving, toast, save } = useSave('email')
    const set = (k: keyof EmailSettings) => (v: string) =>
        setS(p => ({ ...p, [k]: v }))

    return (
        <div className="flex flex-col gap-5">
            {toast && <Toast {...toast} />}

            <SectionCard>
                <SectionHeader icon={Mail} title="Company Branding"
                    desc="Used in candidate invite emails" />
                <div className="px-6 py-4 flex flex-col gap-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                        {([
                            ['companyName', 'Company Name', 'Acme Corp'],
                            ['companyLogoUrl', 'Company Logo URL', 'https://yourcompany.com/logo.png'],
                            ['senderName', 'Email Sender Name', 'Hiring Team at Acme'],
                            ['replyToEmail', 'Reply-to Email', 'hiring@acme.com'],
                        ] as const).map(([key, label, placeholder]) => (
                            <div key={key}>
                                <label className="block text-sm font-semibold text-[#374151] mb-1.5">{label}</label>
                                <Input value={s[key]} onChange={set(key)} placeholder={placeholder} />
                            </div>
                        ))}
                    </div>
                </div>
            </SectionCard>

            <SectionCard>
                <SectionHeader icon={Mail} title="Email Content"
                    desc="Customise the invite email that candidates receive" />
                <div className="px-6 py-4 flex flex-col gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-[#374151] mb-1.5">
                            Custom Email Subject
                        </label>
                        <Input value={s.customSubject} onChange={set('customSubject')}
                            placeholder='e.g. "Your interview with Acme Corp is ready"' />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-[#374151] mb-1.5">
                            Email Body Introduction
                        </label>
                        <Textarea value={s.emailBodyIntro} onChange={set('emailBodyIntro')} rows={3}
                            placeholder='e.g. "Hi {name}, thank you for applying to Acme Corp! We would love to learn more about you…"' />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-[#374151] mb-1.5">
                            Days Until Invite Expires
                        </label>
                        <p className="text-xs text-[#9CA3AF] mb-2">
                            A note is automatically added to the email reminding candidates of the expiry.
                        </p>
                        <div className="flex items-center gap-2">
                            <NumberInput value={s.inviteExpiryDays} min={1} max={30}
                                onChange={v => setS(p => ({ ...p, inviteExpiryDays: v }))} />
                            <span className="text-sm text-[#9CA3AF]">days</span>
                        </div>
                    </div>
                </div>
            </SectionCard>

            <div className="flex justify-end">
                <SaveButton saving={saving} onClick={() => save(s)} />
            </div>
        </div>
    )
}

function NotificationsTab({ initial, userEmail }: {
    initial: NotificationSettings
    userEmail: string
}) {
    const [s, setS] = useState(initial)
    const { saving, toast, save } = useSave('notifications')

    return (
        <div className="flex flex-col gap-5">
            {toast && <Toast {...toast} />}

            <SectionCard>
                <SectionHeader icon={Bell} title="Email Notifications"
                    desc="Control when and where Resonance sends you alerts" />
                <div className="px-6 py-4 flex flex-col gap-0">
                    <FieldRow label="Email on interview complete"
                        desc="Get notified immediately when a candidate finishes their session">
                        <Toggle checked={s.emailOnComplete}
                            onChange={v => setS(p => ({ ...p, emailOnComplete: v }))} />
                    </FieldRow>
                    <FieldRow label="Daily digest"
                        desc="Receive a daily summary of all completed interviews">
                        <Toggle checked={s.dailyDigest}
                            onChange={v => setS(p => ({ ...p, dailyDigest: v }))} />
                    </FieldRow>
                </div>
            </SectionCard>

            <SectionCard>
                <SectionHeader icon={Bell} title="Notification Address"
                    desc="Where recruiter notifications are sent" />
                <div className="px-6 py-4 flex flex-col gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-[#374151] mb-1.5">
                            Notification Email
                        </label>
                        <p className="text-xs text-[#9CA3AF] mb-2">
                            Leave blank to use your profile email ({userEmail}).
                        </p>
                        <Input value={s.notificationEmail}
                            onChange={v => setS(p => ({ ...p, notificationEmail: v }))}
                            placeholder={userEmail} type="email" />
                    </div>
                </div>
            </SectionCard>

            <SectionCard>
                <SectionHeader icon={Bell} title="Score Alerts"
                    desc="Get alerted when a candidate scores below a threshold" />
                <div className="px-6 py-4 flex flex-col gap-0">
                    <FieldRow label="Low score alert"
                        desc="Send an email when a candidate's score falls below your threshold">
                        <Toggle checked={s.lowScoreAlert}
                            onChange={v => setS(p => ({ ...p, lowScoreAlert: v }))} />
                    </FieldRow>
                    {s.lowScoreAlert && (
                        <FieldRow label="Alert threshold"
                            desc="Alert if a candidate scores below this value (0–100)">
                            <div className="flex items-center gap-3">
                                <input
                                    type="range" min={0} max={100}
                                    value={s.lowScoreThreshold}
                                    onChange={e => setS(p => ({ ...p, lowScoreThreshold: +e.target.value }))}
                                    className="w-28 accent-[#6C47FF]"
                                />
                                <NumberInput value={s.lowScoreThreshold} min={0} max={100}
                                    onChange={v => setS(p => ({ ...p, lowScoreThreshold: v }))} />
                            </div>
                        </FieldRow>
                    )}
                </div>
            </SectionCard>

            <div className="flex justify-end">
                <SaveButton saving={saving} onClick={() => save(s)} />
            </div>
        </div>
    )
}

function CompanyTab({ initial }: { initial: CompanyProfile }) {
    const [s, setS] = useState(initial)
    const { saving, toast, save } = useSave('company')
    const set = (k: keyof CompanyProfile) => (v: string) =>
        setS(p => ({ ...p, [k]: v }))

    const INDUSTRIES = [
        'Technology', 'Finance & Banking', 'Healthcare', 'Education',
        'Retail & E-commerce', 'Manufacturing', 'Media & Entertainment',
        'Legal', 'Real Estate', 'Government', 'Non-profit', 'Other',
    ]
    const COMPANY_SIZES = [
        '1–10', '11–50', '51–200', '201–500', '501–1000',
        '1001–5000', '5001–10000', '10000+',
    ]
    const CURRENCIES = [
        { value: 'USD', label: 'USD — US Dollar' },
        { value: 'EUR', label: 'EUR — Euro' },
        { value: 'GBP', label: 'GBP — British Pound' },
        { value: 'NGN', label: 'NGN — Nigerian Naira' },
        { value: 'CAD', label: 'CAD — Canadian Dollar' },
        { value: 'AUD', label: 'AUD — Australian Dollar' },
        { value: 'INR', label: 'INR — Indian Rupee' },
        { value: 'ZAR', label: 'ZAR — South African Rand' },
        { value: 'KES', label: 'KES — Kenyan Shilling' },
        { value: 'GHS', label: 'GHS — Ghanaian Cedi' },
    ]

    // Common IANA timezones
    const TIMEZONES = [
        'UTC', 'Africa/Lagos', 'Africa/Nairobi', 'Africa/Accra',
        'Africa/Johannesburg', 'Europe/London', 'Europe/Paris',
        'Europe/Berlin', 'America/New_York', 'America/Chicago',
        'America/Denver', 'America/Los_Angeles', 'Asia/Dubai',
        'Asia/Kolkata', 'Asia/Singapore', 'Asia/Tokyo',
        'Australia/Sydney', 'Pacific/Auckland',
    ]

    return (
        <div className="flex flex-col gap-5">
            {toast && <Toast {...toast} />}

            <SectionCard>
                <SectionHeader icon={Building2} title="Company Profile"
                    desc="Used across the platform and pre-filled in new jobs" />
                <div className="px-6 py-5 grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-semibold text-[#374151] mb-1.5">Company Name</label>
                        <Input value={s.companyName} onChange={set('companyName')} placeholder="Acme Corp" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-[#374151] mb-1.5">Industry</label>
                        <Select value={s.industry} onChange={set('industry')}
                            options={[{ value: '', label: 'Select industry…' },
                            ...INDUSTRIES.map(i => ({ value: i, label: i }))]} />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-[#374151] mb-1.5">Company Size</label>
                        <Select value={s.companySize} onChange={set('companySize')}
                            options={[{ value: '', label: 'Select size…' },
                            ...COMPANY_SIZES.map(s => ({ value: s, label: `${s} employees` }))]} />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-[#374151] mb-1.5">Default Job Location</label>
                        <Input value={s.defaultLocation} onChange={set('defaultLocation')}
                            placeholder="e.g. Remote, Lagos, New York" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-[#374151] mb-1.5">Default Currency</label>
                        <Select value={s.defaultCurrency} onChange={set('defaultCurrency')}
                            options={CURRENCIES} />
                    </div>
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-semibold text-[#374151] mb-1.5">Timezone</label>
                        <p className="text-xs text-[#9CA3AF] mb-2">Used for scheduling displays across the dashboard.</p>
                        <Select value={s.timezone} onChange={set('timezone')}
                            options={TIMEZONES.map(tz => ({ value: tz, label: tz.replace(/_/g, ' ') }))} />
                    </div>
                </div>
            </SectionCard>

            <div className="flex justify-end">
                <SaveButton saving={saving} onClick={() => save(s)} />
            </div>
        </div>
    )
}

// ─── Root component ────────────────────────────────────────────────────────────

export function SettingsClient({ initialSettings, userEmail, userName }: SettingsClientProps) {
    const [activeTab, setActiveTab] = useState<TabId>('interview')

    return (
        <PageShell
            title="Settings"
            subtitle="Configure your AI interviewer, notifications, company profile, and more."
        >
            <div className="flex flex-col gap-6">

                {/* Tab bar */}
                <div className="flex items-center gap-1 bg-white border border-[#E5E7EB] rounded-2xl p-1.5"
                    style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold
                transition-all duration-150 flex-1 justify-center
                ${activeTab === tab.id
                                    ? 'bg-[#6C47FF] text-white shadow-sm'
                                    : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6]'
                                }`}
                        >
                            <tab.icon className="w-4 h-4 shrink-0" />
                            <span className="hidden sm:inline">{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* Tab content */}
                {activeTab === 'interview' && <InterviewTab initial={initialSettings.interview} />}
                {activeTab === 'aiPrompt' && <AIPromptTab initial={initialSettings.aiPrompt} />}
                {activeTab === 'email' && <EmailTab initial={initialSettings.email} />}
                {activeTab === 'notifications' && <NotificationsTab initial={initialSettings.notifications}
                    userEmail={userEmail} />}
                {activeTab === 'company' && <CompanyTab initial={initialSettings.company} />}
            </div>
        </PageShell>
    )
}