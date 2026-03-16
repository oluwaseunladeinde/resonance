'use client'

/**
 * components/dashboard/app-sidebar.tsx
 * ---------------------------------------------------------------------------
 * The full Resonance dashboard sidebar. Composed of:
 *   - SidebarHeader  — logo + app name, collapses to icon-only
 *   - SidebarContent — primary nav items
 *   - SidebarFooter  — user profile with dropdown actions
 */

import { Home, Briefcase, Users, CalendarCheck, Settings } from 'lucide-react'
import Link from 'next/link'
import {
    Sidebar, SidebarContent, SidebarFooter,
    SidebarHeader, SidebarRail,
} from '@/components/ui/sidebar'
import { ResonanceLogo } from '@/components/icons/logo'
import { SidebarNav } from './sidebar-nav'
import { SidebarUserFooter } from './sidebar-user-footer'

export const NAV_ITEMS = [
    { title: 'Home', href: '/dashboard', icon: Home, exact: true },
    { title: 'Jobs', href: '/dashboard/jobs', icon: Briefcase },
    { title: 'Candidates', href: '/dashboard/candidates', icon: Users },
    { title: 'Schedules / Interview', href: '/dashboard/schedules', icon: CalendarCheck },
    { title: 'Settings', href: '/dashboard/settings', icon: Settings },
]

interface AppSidebarProps {
    user: { name: string | null; email: string; avatarUrl: string | null }
}

export function AppSidebar({ user }: AppSidebarProps) {
    return (
        <Sidebar collapsible="icon" className="border-r border-[#E5E7EB] bg-white">

            {/* ── Header: logo + app name ──────────────────────────────────── */}
            <SidebarHeader className="px-3 py-4 border-b border-[#E5E7EB]">
                <Link href="/" className="flex items-center gap-2.5 min-w-0 px-1 group/logo">
                    {/* Logo mark — always visible, even when sidebar is collapsed */}
                    <ResonanceLogo className="w-9 h-9 shrink-0 group-hover/logo:opacity-80 transition-opacity" />
                    {/* Name — hidden when collapsed to icon-only mode */}
                    <div className="overflow-hidden group-data-[collapsible=icon]:hidden">
                        <p className="font-extrabold text-[15px] text-[#111827] tracking-tight leading-none
              group-hover/logo:text-[#6C47FF] transition-colors duration-200">
                            Resonance
                        </p>
                        <p className="text-[11px] text-[#9CA3AF] mt-0.5 leading-none font-medium">
                            AI Voice Screening
                        </p>
                    </div>
                </Link>
            </SidebarHeader>

            {/* ── Nav ─────────────────────────────────────────────────────── */}
            <SidebarContent className="px-3 py-4">
                <p className="text-[10px] font-bold text-[#9CA3AF] tracking-widest uppercase px-2 mb-3
          group-data-[collapsible=icon]:hidden select-none">
                    Navigation
                </p>
                <SidebarNav items={NAV_ITEMS} />
            </SidebarContent>

            {/* ── Upgrade CTA ─────────────────────────────────────────────── */}
            <div className="px-3 pb-3 group-data-[collapsible=icon]:hidden">
                <a
                    href="/dashboard/upgrade"
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl
            font-semibold text-sm text-white transition-opacity duration-200 hover:opacity-90"
                    style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                >
                    <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                    </svg>
                    Upgrade Plan
                </a>
            </div>

            {/* ── Footer: user profile ─────────────────────────────────────── */}
            <SidebarFooter className="border-t border-[#E5E7EB] p-2">
                <SidebarUserFooter user={user} />
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    )
}