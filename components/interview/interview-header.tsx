/**
 * components/interview/interview-header.tsx
 * ---------------------------------------------------------------------------
 * Public header used on both the interview portal and the session page.
 * No auth nav — this page is accessible to anyone with the link.
 * Shows the Resonance logo + wordmark on the left and an "Interview Portal"
 * badge on the right.
 */

import Link from 'next/link'
import { ResonanceLogo } from '@/components/icons/logo'
import { Shield } from 'lucide-react'

export function InterviewHeader() {
    return (
        <header
            className="w-full bg-white border-b border-[#E5E7EB] px-6 py-4"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
        >
            <div className="max-w-5xl mx-auto flex items-center justify-between">

                {/* Logo — links to landing page */}
                <Link href="/" className="flex items-center gap-2.5 group">
                    <ResonanceLogo className="w-9 h-9" />
                    <span
                        className="font-extrabold text-xl text-[#111827] tracking-tight
              group-hover:text-[#6C47FF] transition-colors duration-200"
                    >
                        Resonance
                    </span>
                </Link>

                {/* Right — portal badge */}
                <div className="flex items-center gap-3">
                    {/* Secure badge */}
                    <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium
            text-[#6B7280] bg-[#F9FAFB] border border-[#E5E7EB]
            px-3 py-1.5 rounded-full">
                        <Shield className="w-3.5 h-3.5 text-emerald-500" />
                        Secure & Confidential
                    </div>

                    {/* Interview portal label */}
                    <div
                        className="flex items-center gap-2 text-xs font-semibold tracking-wide
              uppercase text-[#6C47FF] bg-[#EEF0FF] border border-[#C7D2FE]
              px-3 py-1.5 rounded-full"
                    >
                        <span
                            className="w-1.5 h-1.5 rounded-full bg-[#6C47FF] animate-pulse"
                        />
                        Interview Portal
                    </div>
                </div>

            </div>
        </header>
    )
}