'use client'

/**
 * components/dashboard/shared/breadcrumb.tsx
 * ---------------------------------------------------------------------------
 * Reads the current pathname and maps it to a human-readable breadcrumb.
 * Used in the dashboard layout top bar so every page shows its own title.
 */

import { usePathname } from 'next/navigation'

const ROUTE_LABELS: Record<string, string> = {
    '/dashboard': 'Home',
    '/dashboard/jobs': 'Jobs',
    '/dashboard/jobs/new': 'New Job',
    '/dashboard/candidates': 'Candidates',
    '/dashboard/schedules': 'Schedules',
    '/dashboard/settings': 'Settings',
    '/dashboard/profile': 'My Profile',
    '/dashboard/billing': 'Billing',
    '/dashboard/upgrade': 'Upgrade Plan',
    '/dashboard/analytics': 'Analytics',
}

export function DashboardBreadcrumb() {
    const pathname = usePathname()

    // Try exact match first, then check for dynamic segments (e.g. /dashboard/jobs/[id])
    const label =
        ROUTE_LABELS[pathname] ??
        (pathname.startsWith('/dashboard/jobs/') ? 'Job Details' : null) ??
        (pathname.startsWith('/dashboard/candidates/') ? 'Candidate Details' : null) ??
        (pathname.startsWith('/dashboard/') ? 'Dashboard' : null) ??
        'Dashboard'

    return (
        <span className="text-sm font-semibold text-[#111827]">{label}</span>
    )
}