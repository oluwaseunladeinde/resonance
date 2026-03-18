'use client'

/**
 * components/interview/interview-portal-client.tsx
 * ---------------------------------------------------------------------------
 * Single-screen interview portal — white/purple light theme, no scrolling.
 *
 * Layout (fits one viewport):
 *   Header    — logo left · security badge + "Interview Portal" pill right
 *   Info bar  — role title · department · tags (Full-time / Remote / duration)
 *   ┌─────────────────────────┬──────────────────────────────────┐
 *   │  LEFT                   │  RIGHT                           │
 *   │  Interview Details 2×2  │  Before You Begin 2×2+1 grid    │
 *   │  ─────────────────────  │  ────────────────────────────    │
 *   │  What to Expect bullets │  Ready to Begin join card        │
 *   └─────────────────────────┴──────────────────────────────────┘
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
    Briefcase, MapPin, Clock, Mic,
    Headphones, Wifi, Camera, Circle,
    CheckCircle2, ArrowRight, User, AlertCircle,
    Shield, PartyPopper,
} from 'lucide-react'
import { ResonanceLogo } from '@/components/icons/logo'

interface InterviewPortalClientProps {
    interviewId: string
    jobTitle: string
    department: string | null
    location: string | null
    description: string | null
    candidateName: string
    scheduledAt: string | null
    screeningStatus: string          // 'initiated' | 'in_progress' | 'completed' | 'no_answer' | 'failed'
}

const WHAT_TO_EXPECT = [
    'You will be asked questions about your experience and background.',
    'The AI voice agent will guide you through the entire interview.',
    'Speak clearly and take your time — there is no rush.',
    'Your responses will be recorded and reviewed by the hiring team.',
    'You will receive a follow-up email with next steps after the interview.',
]

const BEFORE_YOU_BEGIN = [
    { icon: Headphones, text: 'Headphones or speakers recommended' },
    { icon: Mic, text: 'Working microphone required' },
    { icon: Camera, text: 'Webcam required' },
    { icon: Wifi, text: 'Stable internet connection' },
    { icon: Circle, text: 'Quiet environment preferred' },
]

export function InterviewPortalClient({
    interviewId,
    jobTitle,
    department,
    location,
    description,
    candidateName,
    screeningStatus,
}: InterviewPortalClientProps) {
    const router = useRouter()
    const [name, setName] = useState(candidateName)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    function handleStart() {
        const trimmed = name.trim()
        if (!trimmed) { setError('Please enter your full name.'); return }
        if (trimmed.length < 2) { setError('Please enter at least 2 characters.'); return }
        setError('')
        setLoading(true)
        const p = new URLSearchParams({
            name: trimmed,
            jobTitle: jobTitle,
            ...(description ? { description } : {}),
        })
        router.push(`/interview/${interviewId}/session?${p.toString()}`)
    }

    // ── Already completed ──────────────────────────────────────────────────────
    // Show a clear "already done" message so the candidate knows not to re-take it.
    if (screeningStatus === 'completed' || screeningStatus === 'failed') {
        return (
            <div className="min-h-screen flex flex-col bg-[#F3F4F6]">
                {/* Header */}
                <header className="flex items-center justify-between px-6 py-3.5
          bg-white border-b border-[#E5E7EB]"
                    style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                    <Link href="/" className="flex items-center gap-2.5 group">
                        <ResonanceLogo className="w-8 h-8" />
                        <span className="font-extrabold text-[#111827] text-lg tracking-tight
              group-hover:text-[#6C47FF] transition-colors duration-200">
                            Resonance
                        </span>
                    </Link>
                    <div className="flex items-center gap-2 text-xs font-semibold tracking-wide
            uppercase text-[#6C47FF] bg-[#EEF0FF] border border-[#C7D2FE]
            px-3 py-1.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#6C47FF]" />
                        Interview Portal
                    </div>
                </header>

                {/* Completed message */}
                <div className="flex-1 flex items-center justify-center px-4 py-12">
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-10
            max-w-md w-full text-center"
                        style={{ boxShadow: '0 8px 32px rgba(108,71,255,0.10)' }}>

                        {/* Icon */}
                        <div className="w-20 h-20 rounded-full flex items-center justify-center
              mx-auto mb-6 bg-emerald-50">
                            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                        </div>

                        <h1 className="text-2xl font-extrabold text-[#111827] mb-3">
                            Interview already completed
                        </h1>
                        <p className="text-[#6B7280] text-sm leading-relaxed mb-2">
                            Hi <span className="font-semibold text-[#374151]">{candidateName}</span>,
                            your screening interview for{' '}
                            <span className="font-semibold text-[#374151]">{jobTitle}</span>{' '}
                            has already been submitted.
                        </p>
                        <p className="text-[#6B7280] text-sm leading-relaxed mb-8">
                            The recruiting team is reviewing your responses and will be in
                            touch shortly. There is no need to take the interview again.
                        </p>

                        {/* What happens next */}
                        <div className="bg-[#EEF0FF] rounded-xl px-5 py-4 mb-8 text-left">
                            <p className="text-xs font-bold text-[#6C47FF] uppercase tracking-wide mb-2">
                                What happens next
                            </p>
                            <ul className="flex flex-col gap-2">
                                {[
                                    'Your responses have been securely saved',
                                    'Our AI is scoring your answers against the job criteria',
                                    'You will receive an email update within 1–2 business days',
                                ].map((item, i) => (
                                    <li key={i} className="flex items-start gap-2 text-xs text-[#374151]">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <Link href="/"
                            className="inline-flex items-center justify-center gap-2 w-full py-3
                rounded-xl font-semibold text-sm text-white hover:opacity-90
                transition-opacity"
                            style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}>
                            Back to Resonance
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="h-screen flex flex-col overflow-hidden bg-[#F3F4F6]">

            {/* ── Header ──────────────────────────────────────────────────────────── */}
            <header className="flex items-center justify-between px-6 py-3.5 shrink-0
        bg-white border-b border-[#E5E7EB]"
                style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>

                <Link href="/" className="flex items-center gap-2.5 group">
                    <ResonanceLogo className="w-8 h-8" />
                    <span className="font-extrabold text-[#111827] text-lg tracking-tight
            group-hover:text-[#6C47FF] transition-colors duration-200">
                        Resonance
                    </span>
                </Link>

                <div className="flex items-center gap-3">
                    <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium
            text-[#6B7280] bg-[#F9FAFB] border border-[#E5E7EB] px-3 py-1.5 rounded-full">
                        <Shield className="w-3 h-3 text-emerald-500" />
                        Secure & Confidential
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold tracking-wide
            uppercase text-[#6C47FF] bg-[#EEF0FF] border border-[#C7D2FE]
            px-3 py-1.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#6C47FF] animate-pulse" />
                        Interview Portal
                    </div>
                </div>
            </header>

            {/* ── Info bar ────────────────────────────────────────────────────────── */}
            <div className="flex items-center gap-4 px-6 py-3 shrink-0
        bg-white border-b border-[#E5E7EB]">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                    {/* Badge */}
                    <div className="flex items-center gap-1.5 text-xs font-semibold
            text-[#6C47FF] bg-[#EEF0FF] border border-[#C7D2FE]
            px-3 py-1 rounded-full shrink-0">
                        <Mic className="w-3 h-3" />
                        AI Voice Screening
                    </div>
                    <span className="hidden sm:block text-[#D1D5DB] text-sm">·</span>
                    <p className="hidden sm:block text-[#9CA3AF] text-xs shrink-0">
                        You&apos;re invited to interview for
                    </p>
                    <p className="font-bold text-[#111827] text-sm md:text-base truncate">
                        {jobTitle}
                        {department && (
                            <span className="text-[#6C47FF] font-semibold"> @ {department}</span>
                        )}
                    </p>
                </div>
                {/* Tags */}
                <div className="flex items-center gap-2 shrink-0">
                    {['Full-time', location ?? 'Remote', '15–20 minutes'].map(tag => (
                        <span key={tag}
                            className="hidden sm:block text-xs font-medium text-[#6B7280]
                bg-[#F3F4F6] border border-[#E5E7EB] px-2.5 py-1 rounded-lg">
                            {tag}
                        </span>
                    ))}
                </div>
            </div>

            {/* ── Main content ────────────────────────────────────────────────────── */}
            <div className="flex-1 grid lg:grid-cols-[1fr_400px] min-h-0 overflow-hidden">

                {/* ── LEFT col ──────────────────────────────────────────────────────── */}
                <div className="flex flex-col gap-4 p-5 overflow-y-auto border-r border-[#E5E7EB]">

                    {/* Interview Details — 2×2 grid */}
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5"
                        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                        <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mb-4">
                            Interview Details
                        </p>
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { icon: Briefcase, label: 'Position', value: jobTitle, iconBg: '#EEF0FF', iconColor: 'text-[#6C47FF]' },
                                { icon: MapPin, label: 'Location', value: location ?? 'Remote', iconBg: '#F0F9FF', iconColor: 'text-blue-500' },
                                { icon: Clock, label: 'Duration', value: '15–20 minutes', iconBg: '#F0FDF4', iconColor: 'text-emerald-600' },
                                { icon: Mic, label: 'Type', value: 'AI Voice Screening', iconBg: '#F5F3FF', iconColor: 'text-[#7C3AED]' },
                            ].map(({ icon: Icon, label, value, iconBg, iconColor }) => (
                                <div key={label} className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                                        style={{ background: iconBg }}>
                                        <Icon className={`w-3.5 h-3.5 ${iconColor}`} />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[10px] text-[#9CA3AF] font-medium mb-0.5">{label}</p>
                                        <p className="text-sm font-semibold text-[#111827] leading-tight truncate">{value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {/* Tags */}
                        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-[#F3F4F6]">
                            {[department ?? 'Engineering', 'English'].filter(Boolean).map(tag => (
                                <span key={tag as string}
                                    className="text-xs font-medium text-[#6B7280] bg-[#F3F4F6]
                    border border-[#E5E7EB] px-2.5 py-1 rounded-full">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* What to Expect */}
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 flex-1"
                        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                        <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mb-4">
                            What to Expect
                        </p>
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

                {/* ── RIGHT col ─────────────────────────────────────────────────────── */}
                <div className="flex flex-col gap-4 p-5 overflow-y-auto">

                    {/* Before You Begin */}
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5"
                        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                        <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mb-4">
                            Before You Begin
                        </p>
                        <div className="grid grid-cols-2 gap-2.5">
                            {BEFORE_YOU_BEGIN.map(({ icon: Icon, text }) => (
                                <div key={text}
                                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5
                    border border-[#E5E7EB] bg-[#F9FAFB]">
                                    <Icon className="w-4 h-4 text-[#6B7280] shrink-0" />
                                    <span className="text-xs text-[#6B7280] leading-tight">{text}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Ready to Begin — join card */}
                    <div className="bg-white rounded-2xl p-5 flex-1 flex flex-col
            border border-[#C7D2FE]"
                        style={{ boxShadow: '0 4px 20px rgba(108,71,255,0.10)' }}>

                        {/* Heading */}
                        <div className="flex items-start gap-3 mb-5">
                            <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 bg-[#EEF0FF]">
                                <User className="w-4 h-4 text-[#6C47FF]" />
                            </div>
                            <div>
                                <p className="font-bold text-[#111827] text-sm">Ready to begin?</p>
                                <p className="text-xs text-[#9CA3AF] mt-0.5">
                                    Enter your name to start the interview
                                </p>
                            </div>
                        </div>

                        {/* Name input */}
                        <div className="mb-4">
                            <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                                Full Name <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                    <User className="w-3.5 h-3.5 text-[#9CA3AF]" />
                                </div>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={e => { setName(e.target.value); if (error) setError('') }}
                                    onKeyDown={e => e.key === 'Enter' && handleStart()}
                                    placeholder="e.g. John Smith"
                                    autoComplete="name"
                                    autoFocus
                                    className="w-full pl-9 pr-4 py-3 rounded-xl text-sm font-medium
                    text-[#111827] placeholder:text-[#9CA3AF] border
                    focus:outline-none focus:ring-2 focus:ring-[#6C47FF]/20
                    focus:border-[#6C47FF] transition-all duration-200"
                                    style={{
                                        background: error ? '#FEF2F2' : '#F9FAFB',
                                        borderColor: error ? '#EF4444' : '#E5E7EB',
                                    }}
                                />
                            </div>
                            {error && (
                                <div className="flex items-center gap-1.5 mt-1.5">
                                    <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                                    <p className="text-xs text-red-500 font-medium">{error}</p>
                                </div>
                            )}
                        </div>

                        {/* Start button */}
                        <button
                            onClick={handleStart}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl
                font-bold text-sm text-white mt-auto transition-all duration-200
                hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
                            style={{
                                background: loading
                                    ? '#9CA3AF'
                                    : 'linear-gradient(135deg, #7C3AED, #4F46E5)',
                                boxShadow: loading ? 'none' : '0 4px 16px rgba(108,71,255,0.35)',
                            }}
                        >
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Starting…
                                </>
                            ) : (
                                <>
                                    Start Interview
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>

                        {/* Consent */}
                        <p className="text-[11px] text-center text-[#9CA3AF] mt-3 leading-relaxed">
                            By starting, you agree that your responses will be recorded and
                            reviewed by the hiring team.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}