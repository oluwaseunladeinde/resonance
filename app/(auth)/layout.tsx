/**
 * app/(auth)/layout.tsx
 * ---------------------------------------------------------------------------
 * Shared layout for /sign-in and /sign-up.
 * Full-screen centered layout with the ScreenAI brand above the Clerk widget.
 */

import Link from 'next/link'
import { ResonanceLogo } from '@/components/icons/logo'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #F3F4F6 0%, #EEF0FF 50%, #F3F4F6 100%)' }}
        >
            {/* Decorative blobs */}
            <div className="absolute top-1/4 -left-32 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-30"
                style={{ background: '#7C3AED' }} />
            <div className="absolute bottom-1/4 -right-32 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-20"
                style={{ background: '#4F46E5' }} />

            {/* Brand */}
            <Link href="/" className="relative flex items-center gap-3 mb-8 group">
                <ResonanceLogo className="w-10 h-10" />
                <span className="font-extrabold text-2xl text-[#111827] tracking-tight">
                    Resonance
                </span>
            </Link>

            {/* Clerk widget */}
            <div className="relative w-full flex justify-center">
                {children}
            </div>

            <p className="relative mt-8 text-xs text-[#9CA3AF]">
                © 2026 Resonance AI. All rights reserved.
            </p>
        </div>
    )
}