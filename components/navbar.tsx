'use client'

import { useState, useEffect } from 'react'
import { Menu, X, LayoutDashboard } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@clerk/nextjs'
import { ResonanceLogo } from '@/components/icons/logo';

const navLinks = [
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Features', href: '#features' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
]

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)
    const { isSignedIn, isLoaded } = useAuth()

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40)
        window.addEventListener('scroll', onScroll)
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
            ? 'bg-white/95 backdrop-blur-xl shadow-sm border-b border-[#E5E7EB]'
            : 'bg-transparent'
            }`}>
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

                {/* Logo */}
                <Link href="/" className="flex items-center gap-2.5 group">
                    <ResonanceLogo className="w-9 h-9" />
                    <span className="font-extrabold text-xl text-[#111827] tracking-tight
            group-hover:text-[#6C47FF] transition-colors duration-200">
                        Resonance
                    </span>
                </Link>

                {/* Desktop nav links */}
                <div className="hidden md:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <a key={link.label} href={link.href}
                            className="text-sm font-medium text-[#6B7280] hover:text-[#111827] transition-colors duration-200">
                            {link.label}
                        </a>
                    ))}
                </div>

                {/* Desktop CTA — swaps based on auth state */}
                <div className="hidden md:flex items-center gap-3">
                    {/* Show a placeholder while Clerk loads to prevent layout shift */}
                    {!isLoaded ? (
                        <div className="h-9 w-32 rounded-xl bg-[#F3F4F6] animate-pulse" />
                    ) : isSignedIn ? (
                        /* Authenticated: single "Go to Dashboard" button */
                        <Link href="/dashboard"
                            className="flex items-center gap-2 text-sm font-semibold text-white
                px-5 py-2.5 rounded-xl transition-all duration-200 hover:opacity-90"
                            style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}>
                            <LayoutDashboard className="w-4 h-4" />
                            Go to Dashboard
                        </Link>
                    ) : (
                        /* Unauthenticated: sign in + sign up */
                        <>
                            <Link href="/sign-in"
                                className="text-sm font-medium text-[#6B7280] hover:text-[#111827]
                  transition-colors px-4 py-2">
                                Sign in
                            </Link>
                            <Link href="/sign-up"
                                className="text-sm font-semibold text-white px-5 py-2.5 rounded-xl
                  transition-all duration-200 hover:opacity-90"
                                style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}>
                                Start free trial
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile toggle */}
                <button
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="md:hidden text-[#6B7280] hover:text-[#111827] transition-colors p-2"
                >
                    {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {/* Mobile menu */}
            {mobileOpen && (
                <div className="md:hidden bg-white border-t border-[#E5E7EB] px-6 py-5
          flex flex-col gap-4 shadow-lg">
                    {navLinks.map((link) => (
                        <a key={link.label} href={link.href}
                            onClick={() => setMobileOpen(false)}
                            className="text-[#374151] hover:text-[#111827] font-medium text-base transition-colors">
                            {link.label}
                        </a>
                    ))}

                    {isLoaded && (
                        isSignedIn ? (
                            <Link href="/dashboard"
                                onClick={() => setMobileOpen(false)}
                                className="mt-2 flex items-center justify-center gap-2 text-white
                  font-semibold text-sm px-5 py-3 rounded-xl"
                                style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}>
                                <LayoutDashboard className="w-4 h-4" />
                                Back to Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link href="/sign-in"
                                    onClick={() => setMobileOpen(false)}
                                    className="text-center text-[#6B7280] font-medium text-sm px-5 py-3
                    rounded-xl border border-[#E5E7EB] hover:bg-[#F9FAFB] transition-colors">
                                    Sign in
                                </Link>
                                <Link href="/sign-up"
                                    onClick={() => setMobileOpen(false)}
                                    className="text-center text-white font-semibold text-sm px-5 py-3 rounded-xl"
                                    style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}>
                                    Start free trial
                                </Link>
                            </>
                        )
                    )}
                </div>
            )}
        </nav>
    )
}