'use client'

/**
 * components/interview/interview-join-card.tsx
 * ---------------------------------------------------------------------------
 * Right column of the interview portal — name input + start button.
 * Client component: needs useState for the name field and router for navigation.
 *
 * On submit → navigates to /interview/[id]/session with the name
 * passed as a URL search param so the session page can greet the user.
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Mic, ArrowRight, User, Wifi, Volume2, AlertCircle } from 'lucide-react'

interface InterviewJoinCardProps {
    interviewId: string
    candidateName: string   // pre-filled from DB, editable
    jobTitle: string
}

const TIPS = [
    { icon: Wifi, text: 'Use a stable internet connection' },
    { icon: Volume2, text: 'Find a quiet room with no background noise' },
    { icon: Mic, text: 'Test your microphone before starting' },
]

export function InterviewJoinCard({
    interviewId,
    candidateName,
    jobTitle,
}: InterviewJoinCardProps) {
    const router = useRouter()
    const [name, setName] = useState(candidateName)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    function handleStart() {
        const trimmed = name.trim()
        if (!trimmed) {
            setError('Please enter your full name before starting.')
            return
        }
        if (trimmed.length < 2) {
            setError('Please enter at least 2 characters.')
            return
        }
        setError('')
        setLoading(true)
        // Pass name as a search param so the session page can use it
        router.push(
            `/interview/${interviewId}/session?name=${encodeURIComponent(trimmed)}`
        )
    }

    return (
        <div className="flex flex-col gap-6">

            {/* ── Main join card ────────────────────────────────────────────────── */}
            <div
                className="bg-white rounded-2xl border border-[#E5E7EB] p-8"
                style={{ boxShadow: '0 4px 24px rgba(108,71,255,0.10), 0 2px 8px rgba(0,0,0,0.06)' }}
            >
                {/* Icon */}
                <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
                    style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                >
                    <Mic className="w-7 h-7 text-white" />
                </div>

                {/* Heading */}
                <h2 className="text-2xl font-extrabold text-[#111827] mb-1">
                    Ready to start?
                </h2>
                <p className="text-sm text-[#6B7280] mb-7 leading-relaxed">
                    You&laquo;re about to begin your AI-powered screening interview for{' '}
                    <span className="font-semibold text-[#374151]">{jobTitle}</span>.
                    Confirm your name and click Start Interview when you&laquo;re ready.
                </p>

                {/* Name input */}
                <div className="mb-5">
                    <label
                        htmlFor="candidate-name"
                        className="block text-sm font-semibold text-[#374151] mb-2"
                    >
                        Your full name
                    </label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                            <User className="w-4 h-4 text-[#9CA3AF]" />
                        </div>
                        <input
                            id="candidate-name"
                            type="text"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value)
                                if (error) setError('')
                            }}
                            onKeyDown={(e) => e.key === 'Enter' && handleStart()}
                            placeholder="Enter your full name"
                            className="w-full pl-10 pr-4 py-3.5 rounded-xl border text-[#111827]
                text-sm font-medium placeholder:text-[#9CA3AF]
                focus:outline-none focus:ring-2 focus:ring-[#6C47FF] focus:border-transparent
                transition-all duration-200"
                            style={{
                                borderColor: error ? '#EF4444' : '#E5E7EB',
                                background: error ? '#FEF2F2' : '#F9FAFB',
                            }}
                            autoComplete="name"
                            autoFocus
                        />
                    </div>

                    {/* Error message */}
                    {error && (
                        <div className="flex items-center gap-1.5 mt-2">
                            <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                            <p className="text-xs text-red-500 font-medium">{error}</p>
                        </div>
                    )}
                </div>

                {/* Start button */}
                <button
                    onClick={handleStart}
                    disabled={loading}
                    className="group w-full flex items-center justify-center gap-2
            text-white font-bold text-base py-4 rounded-xl
            transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
                    style={{
                        background: loading
                            ? '#9CA3AF'
                            : 'linear-gradient(135deg, #7C3AED, #4F46E5)',
                        boxShadow: loading
                            ? 'none'
                            : '0 4px 16px rgba(108,71,255,0.35)',
                    }}
                >
                    {loading ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Starting…
                        </>
                    ) : (
                        <>
                            <Mic className="w-5 h-5" />
                            Start Interview
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </>
                    )}
                </button>

                {/* Disclaimer */}
                <p className="text-xs text-center text-[#9CA3AF] mt-4 leading-relaxed">
                    By starting, you consent to this interview being recorded and
                    transcribed for evaluation purposes.
                </p>
            </div>

            {/* ── Pre-interview tips ────────────────────────────────────────────── */}
            <div
                className="bg-white rounded-2xl border border-[#E5E7EB] p-6"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
            >
                <h3 className="text-sm font-bold text-[#111827] mb-4">
                    Before you begin
                </h3>
                <div className="flex flex-col gap-4">
                    {TIPS.map(({ icon: Icon, text }, i) => (
                        <div key={i} className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-[#EEF0FF] flex items-center justify-center shrink-0">
                                <Icon className="w-4 h-4 text-[#6C47FF]" />
                            </div>
                            <p className="text-sm text-[#6B7280]">{text}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Support note ──────────────────────────────────────────────────── */}
            <p className="text-xs text-center text-[#9CA3AF] leading-relaxed px-2">
                Having trouble?{' '}
                <a href="mailto:support@resonance.ai"
                    className="text-[#6C47FF] hover:text-[#5835EE] font-medium underline
            underline-offset-2 transition-colors">
                    Contact support
                </a>
            </p>

        </div>
    )
}