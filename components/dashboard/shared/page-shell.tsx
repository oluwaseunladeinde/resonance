/**
 * components/dashboard/shared/page-shell.tsx
 * ---------------------------------------------------------------------------
 * Consistent page wrapper used by every dashboard page.
 * Provides: page header (title + subtitle + optional CTA), content area.
 */

import { ReactNode } from 'react'

interface PageShellProps {
    title: string
    subtitle?: string
    cta?: ReactNode
    children: ReactNode
}

export function PageShell({ title, subtitle, cta, children }: PageShellProps) {
    return (
        <div className="flex flex-col gap-6 p-6 md:p-8 max-w-7xl w-full mx-auto">
            {/* Page header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-[#111827] tracking-tight">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="text-sm text-[#6B7280] mt-1">{subtitle}</p>
                    )}
                </div>
                {cta && <div className="shrink-0">{cta}</div>}
            </div>

            {/* Page content */}
            {children}
        </div>
    )
}