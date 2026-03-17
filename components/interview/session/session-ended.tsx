'use client'

/**
 * components/interview/session/session-ended.tsx
 * Completion screen shown after the interview finishes.
 */

import Link from 'next/link'
import { CheckCircle2, Clock, ArrowLeft } from 'lucide-react'
import { ResonanceLogo } from '@/components/icons/logo'

interface SessionEndedProps {
    candidateName: string
    jobTitle: string
    callSeconds: number
    messageCount: number
}

function fmtTime(s: number): string {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

export function SessionEnded({
    candidateName,
    jobTitle,
    callSeconds,
    messageCount,
}: SessionEndedProps) {
    return (
        <div
            className="min-h-screen flex flex-col items-center justify-center px-4 py-12"
            style={{ background: 'linear-gradient(135deg, #F3F4F6 0%, #EEF0FF 100%)' }}
        >
            <div
                className="bg-white rounded-2xl border border-[#E5E7EB] p-10 max-w-md w-full text-center"
                style={{ boxShadow: '0 8px 32px rgba(108,71,255,0.12)' }}
            >
                {/* Success icon */}
                <div
                    className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
                    style={{ background: 'linear-gradient(135deg, #D1FAE5, #A7F3D0)' }}
                >
                    <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                </div>

                {/* Heading */}
                <h1 className="text-2xl font-extrabold text-[#111827] mb-2">
                    Interview Complete!
                </h1>
                <p className="text-[#6B7280] text-sm leading-relaxed mb-6">
                    Thank you, <span className="font-semibold text-[#374151]">{candidateName}</span>.
                    Your responses for the{' '}
                    <span className="font-semibold text-[#374151]">{jobTitle}</span>{' '}
                    position have been recorded and will be reviewed by the recruiting team.
                </p>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-8">
                    <div className="bg-[#F9FAFB] rounded-xl px-4 py-3 border border-[#E5E7EB]">
                        <div className="flex items-center justify-center gap-1.5 mb-1">
                            <Clock className="w-3.5 h-3.5 text-[#6C47FF]" />
                            <span className="text-[11px] text-[#9CA3AF] font-medium uppercase tracking-wide">Duration</span>
                        </div>
                        <p className="text-xl font-extrabold text-[#111827] font-mono">
                            {fmtTime(callSeconds)}
                        </p>
                    </div>

                    <div className="bg-[#F9FAFB] rounded-xl px-4 py-3 border border-[#E5E7EB]">
                        <div className="flex items-center justify-center gap-1.5 mb-1">
                            <ResonanceLogo className="w-3.5 h-3.5" />
                            <span className="text-[11px] text-[#9CA3AF] font-medium uppercase tracking-wide">Exchanges</span>
                        </div>
                        <p className="text-xl font-extrabold text-[#111827]">
                            {Math.ceil(messageCount / 2)}
                        </p>
                    </div>
                </div>

                {/* What happens next */}
                <div className="bg-[#EEF0FF] rounded-xl px-5 py-4 mb-8 text-left">
                    <p className="text-xs font-bold text-[#6C47FF] uppercase tracking-wide mb-2">
                        What happens next
                    </p>
                    <ul className="space-y-2">
                        {[
                            'Your interview has been securely saved',
                            'Our AI will score your responses against the job criteria',
                            "You'll receive an email update within 1–2 business days",
                        ].map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-[#374151]">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-3">
                    <Link
                        href="/"
                        className="w-full py-3 rounded-xl font-semibold text-sm text-white
              text-center hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                        style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Resonance
                    </Link>
                    <button
                        onClick={() => window.close()}
                        className="w-full py-3 rounded-xl font-medium text-sm text-[#6B7280]
              border border-[#E5E7EB] bg-white hover:bg-[#F9FAFB] transition-colors"
                    >
                        Close window
                    </button>
                </div>
            </div>

            <p className="mt-8 text-xs text-[#9CA3AF]">
                © {new Date().getFullYear()} Resonance AI · Powered by Murf Falcon TTS
            </p>
        </div>
    )
}