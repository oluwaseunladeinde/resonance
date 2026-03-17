/**
 * app/interview/[id]/not-found.tsx
 * ---------------------------------------------------------------------------
 * Rendered when getInterviewById() returns null — the ID doesn't exist
 * in the database or has been removed.
 *
 * This is scoped to the /interview/[id] segment so it only overrides
 * the 404 UI for interview routes, not the whole app.
 */

import Link from 'next/link'
import { InterviewHeader } from '@/components/interview/interview-header';
import { AlertTriangle, ArrowLeft } from 'lucide-react'

export default function InterviewNotFound() {
    return (
        <div className="min-h-screen flex flex-col" style={{ background: '#F3F4F6' }}>
            <InterviewHeader />

            <div className="flex-1 flex items-center justify-center px-6 py-20">
                <div
                    className="bg-white rounded-2xl border border-[#E5E7EB] p-10
            max-w-md w-full text-center"
                    style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}
                >
                    {/* Icon */}
                    <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
                        style={{ background: '#FFF7ED' }}
                    >
                        <AlertTriangle className="w-8 h-8 text-amber-500" />
                    </div>

                    {/* Copy */}
                    <h1 className="text-2xl font-extrabold text-[#111827] mb-3">
                        Interview not found
                    </h1>
                    <p className="text-[#6B7280] text-sm leading-relaxed mb-8">
                        This interview link is invalid or has expired. Please check the link
                        you received and try again. If you believe this is an error, contact
                        the recruiter who sent you this link.
                    </p>

                    {/* Actions */}
                    <div className="flex flex-col gap-3">
                        <a
                            href="mailto:support@resonance.ai"
                            className="w-full py-3 rounded-xl font-semibold text-sm text-white
                transition-all duration-200 hover:opacity-90"
                            style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                        >
                            Contact Support
                        </a>
                        <Link
                            href="/"
                            className="w-full py-3 rounded-xl font-medium text-sm text-[#6B7280]
                border border-[#E5E7EB] bg-white hover:bg-[#F9FAFB]
                transition-colors duration-200 flex items-center justify-center gap-2"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back to Resonance
                        </Link>
                    </div>
                </div>
            </div>

            <footer className="py-6 text-center">
                <p className="text-xs text-[#9CA3AF]">
                    © {new Date().getFullYear()} Resonance AI
                </p>
            </footer>
        </div>
    )
}