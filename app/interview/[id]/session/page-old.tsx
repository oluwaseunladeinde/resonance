'use client'

/**
 * app/interview/[id]/session/page.tsx
 * ---------------------------------------------------------------------------
 * Interview session shell — the page the candidate lands on after clicking
 * "Start Interview" on the portal page.
 *
 * Client Component:
 *  - Reads `name` and `id` from URL params / search params
 *  - Shows a "connecting to AI agent" state (placeholder for voice integration)
 *  - Structure is ready for Vapi / Bland AI / Retell AI to be wired in
 *
 * The actual voice agent call will be initiated here in Phase 3.
 * For now it renders a clear "session active" shell with the candidate's name
 * and a placeholder waveform animation.
 */

import { use, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { InterviewHeader } from '@/components/interview/interview-header'
import {
    Mic, MicOff, PhoneOff, Clock,
    Loader2, Wifi, Volume2,
} from 'lucide-react'
import { ResonanceLogo } from '@/components/icons/logo'

// ─── Waveform bars — pre-computed at module level (no Math.random in render) ──
const WAVE_BARS = Array.from({ length: 24 }, (_, i) => ({
    height: 16 + Math.sin(i * 0.9) * 12 + Math.random() * 8,
    delay: i * 0.08,
    duration: 0.8 + Math.random() * 0.6,
}))

// ─── Session states ────────────────────────────────────────────────────────────
type SessionState = 'connecting' | 'active' | 'ended'

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function InterviewSessionPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = use(params)
    const searchParams = useSearchParams()
    const name = searchParams.get('name') ?? 'Candidate'

    const [sessionState, setSessionState] = useState<SessionState>('connecting')
    const [callTime, setCallTime] = useState(0)
    const [muted, setMuted] = useState(false)

    // Simulate connection delay — replace with real voice agent init in Phase 3
    useEffect(() => {
        const t = setTimeout(() => setSessionState('active'), 3000)
        return () => clearTimeout(t)
    }, [])

    // Call timer — runs while session is active
    useEffect(() => {
        if (sessionState !== 'active') return
        const t = setInterval(() => setCallTime(s => s + 1), 1000)
        return () => clearInterval(t)
    }, [sessionState])

    const fmt = (s: number) =>
        `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

    function handleEndCall() {
        setSessionState('ended')
    }

    return (
        <div className="min-h-screen flex flex-col" style={{ background: '#F3F4F6' }}>
            <InterviewHeader />

            <div className="flex-1 flex items-center justify-center px-4 py-10">
                <div className="w-full max-w-2xl flex flex-col gap-6">

                    {/* ── CONNECTING STATE ────────────────────────────────────────── */}
                    {sessionState === 'connecting' && (
                        <div
                            className="bg-white rounded-2xl border border-[#E5E7EB] p-10 text-center"
                            style={{ boxShadow: '0 4px 24px rgba(108,71,255,0.10)' }}
                        >
                            <div className="flex items-center justify-center mb-6">
                                <div className="relative">
                                    <div
                                        className="w-20 h-20 rounded-full flex items-center justify-center"
                                        style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                                    >
                                        <ResonanceLogo className="w-10 h-10" />
                                    </div>
                                    {/* Pulsing ring */}
                                    <div
                                        className="absolute inset-0 rounded-full animate-ping opacity-20"
                                        style={{ background: '#6C47FF' }}
                                    />
                                </div>
                            </div>

                            <h2 className="text-2xl font-extrabold text-[#111827] mb-2">
                                Connecting to AI agent…
                            </h2>
                            <p className="text-[#6B7280] text-sm mb-6">
                                Hi <span className="font-semibold text-[#374151]">{name}</span>,
                                your AI interviewer is preparing. This will take just a moment.
                            </p>

                            <div className="flex items-center justify-center gap-2 text-sm text-[#6B7280]">
                                <Loader2 className="w-4 h-4 animate-spin text-[#6C47FF]" />
                                Establishing secure connection…
                            </div>

                            {/* Status checklist */}
                            <div className="mt-8 flex flex-col gap-2.5 max-w-xs mx-auto text-left">
                                {[
                                    { icon: Wifi, label: 'Checking connection quality' },
                                    { icon: Mic, label: 'Verifying microphone access' },
                                    { icon: Volume2, label: 'Loading interview questions' },
                                ].map(({ icon: Icon, label }, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="w-6 h-6 rounded-full bg-[#EEF0FF] flex items-center justify-center">
                                            <Icon className="w-3 h-3 text-[#6C47FF]" />
                                        </div>
                                        <span className="text-xs text-[#6B7280]">{label}</span>
                                        <div className="ml-auto">
                                            <Loader2 className="w-3 h-3 animate-spin text-[#9CA3AF]" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ── ACTIVE SESSION STATE ─────────────────────────────────────── */}
                    {sessionState === 'active' && (
                        <>
                            {/* Active call card */}
                            <div
                                className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden"
                                style={{ boxShadow: '0 4px 24px rgba(108,71,255,0.12)' }}
                            >
                                {/* Top bar */}
                                <div
                                    className="flex items-center justify-between px-6 py-4 border-b border-[#F3F4F6]"
                                    style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                                        <span className="text-white text-sm font-semibold">
                                            Interview in progress
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-full">
                                        <Clock className="w-3.5 h-3.5 text-white" />
                                        <span className="text-white text-xs font-mono">{fmt(callTime)}</span>
                                    </div>
                                </div>

                                {/* AI avatar + waveform */}
                                <div className="px-6 py-10 flex flex-col items-center">
                                    <div className="relative mb-6">
                                        <div
                                            className="w-20 h-20 rounded-full flex items-center justify-center"
                                            style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                                        >
                                            <ResonanceLogo className="w-10 h-10" />
                                        </div>
                                        <div
                                            className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full
                        bg-emerald-400 border-2 border-white flex items-center justify-center"
                                        >
                                            <Mic className="w-3 h-3 text-white" />
                                        </div>
                                    </div>

                                    <p className="text-sm font-semibold text-[#374151] mb-1">
                                        Resonance AI Interviewer
                                    </p>
                                    <p className="text-xs text-[#9CA3AF] mb-8">Speaking…</p>

                                    {/* Waveform */}
                                    <div className="flex items-center gap-1 h-12">
                                        {WAVE_BARS.map((bar, i) => (
                                            <div
                                                key={i}
                                                className="w-1 rounded-full"
                                                style={{
                                                    height: `${bar.height}px`,
                                                    background: 'linear-gradient(180deg, #7C3AED, #4F46E5)',
                                                    animation: `wave ${bar.duration}s ease-in-out infinite`,
                                                    animationDelay: `${bar.delay}s`,
                                                    opacity: muted ? 0.2 : 0.8,
                                                    transition: 'opacity 0.3s',
                                                }}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Candidate label */}
                                <div className="px-6 pb-4 flex justify-center">
                                    <div className="flex items-center gap-2 bg-[#F3F4F6] border border-[#E5E7EB]
                    px-4 py-2 rounded-full">
                                        <div className="w-2 h-2 rounded-full bg-emerald-400" />
                                        <span className="text-xs font-medium text-[#374151]">
                                            {name}
                                        </span>
                                        {muted && (
                                            <span className="text-xs text-red-500 font-medium ml-1">
                                                (muted)
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Controls */}
                                <div className="flex items-center justify-center gap-4 px-6 py-5
                  border-t border-[#F3F4F6] bg-[#F9FAFB]">

                                    {/* Mute toggle */}
                                    <button
                                        onClick={() => setMuted(m => !m)}
                                        className="flex flex-col items-center gap-1.5 group"
                                    >
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center
                      border-2 transition-all duration-200 ${muted
                                                ? 'bg-red-50 border-red-300'
                                                : 'bg-white border-[#E5E7EB] hover:border-[#C7D2FE] hover:bg-[#EEF0FF]'
                                            }`}>
                                            {muted
                                                ? <MicOff className="w-5 h-5 text-red-500" />
                                                : <Mic className="w-5 h-5 text-[#6C47FF]" />
                                            }
                                        </div>
                                        <span className="text-[10px] font-medium text-[#9CA3AF]">
                                            {muted ? 'Unmute' : 'Mute'}
                                        </span>
                                    </button>

                                    {/* End call */}
                                    <button
                                        onClick={handleEndCall}
                                        className="flex flex-col items-center gap-1.5"
                                    >
                                        <div className="w-14 h-14 rounded-full bg-red-500 hover:bg-red-600
                      flex items-center justify-center transition-colors duration-200
                      shadow-lg shadow-red-200">
                                            <PhoneOff className="w-6 h-6 text-white" />
                                        </div>
                                        <span className="text-[10px] font-medium text-[#9CA3AF]">
                                            End call
                                        </span>
                                    </button>
                                </div>
                            </div>

                            {/* Placeholder notice */}
                            <div
                                className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4
                  flex items-start gap-3"
                            >
                                <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center shrink-0 mt-0.5">
                                    <span className="text-amber-600 text-xs font-bold">i</span>
                                </div>
                                <p className="text-sm text-amber-800 leading-relaxed">
                                    <span className="font-semibold">Voice agent coming soon.</span>{' '}
                                    This is the interview session shell. The AI voice agent (Vapi / Bland AI)
                                    will be connected here in the next development phase.
                                </p>
                            </div>
                        </>
                    )}

                    {/* ── ENDED STATE ─────────────────────────────────────────────── */}
                    {sessionState === 'ended' && (
                        <div
                            className="bg-white rounded-2xl border border-[#E5E7EB] p-10 text-center"
                            style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}
                        >
                            <div
                                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 bg-emerald-50"
                            >
                                <span className="text-3xl">✅</span>
                            </div>

                            <h2 className="text-2xl font-extrabold text-[#111827] mb-3">
                                Interview complete
                            </h2>
                            <p className="text-[#6B7280] text-sm leading-relaxed mb-2">
                                Thank you, <span className="font-semibold text-[#374151]">{name}</span>.
                                Your responses have been recorded and will be reviewed shortly.
                            </p>
                            <p className="text-[#6B7280] text-sm leading-relaxed mb-8">
                                You&laquo;ll receive a follow-up email once the evaluation is complete.
                            </p>

                            <div
                                className="inline-flex items-center gap-2 text-xs font-mono
                  text-[#9CA3AF] bg-[#F3F4F6] border border-[#E5E7EB]
                  px-4 py-2 rounded-full mb-8"
                            >
                                <Clock className="w-3.5 h-3.5" />
                                Duration: {fmt(callTime)}
                            </div>

                            <div className="flex flex-col gap-3">
                                <Link
                                    href="/"
                                    className="w-full py-3 rounded-xl font-semibold text-sm text-white
                    text-center transition-all duration-200 hover:opacity-90"
                                    style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                                >
                                    Back to Resonance
                                </Link>
                                <button
                                    onClick={() => window.close()}
                                    className="w-full py-3 rounded-xl font-medium text-sm text-[#6B7280]
                    border border-[#E5E7EB] bg-white hover:bg-[#F9FAFB]
                    transition-colors duration-200"
                                >
                                    Close window
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </div>

            <footer className="py-6 text-center">
                <p className="text-xs text-[#9CA3AF]">
                    © {new Date().getFullYear()} Resonance AI — Powered by AI Voice Technology
                </p>
            </footer>

            <style>{`
        @keyframes wave {
          0%, 100% { transform: scaleY(0.3); }
          50%       { transform: scaleY(1);   }
        }
      `}</style>
        </div>
    )
}