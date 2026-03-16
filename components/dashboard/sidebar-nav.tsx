'use client'

/**
 * components/dashboard/sidebar-nav.tsx
 * ---------------------------------------------------------------------------
 * Client component — needs usePathname() to highlight the active route.
 *
 * Active state rules:
 *  - exact: true  → only active on exact href match (used for /dashboard)
 *  - exact: false → active when pathname starts with href (sub-routes included)
 *
 * Tooltip shows the nav label when the sidebar is collapsed to icon-only.
 */

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LucideIcon } from 'lucide-react'
import {
    SidebarGroup, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from '@/components/ui/sidebar'

interface NavItem {
    title: string
    href: string
    icon: LucideIcon
    exact?: boolean
}

export function SidebarNav({ items }: { items: NavItem[] }) {
    const pathname = usePathname()

    return (
        <SidebarGroup className="p-0">
            <SidebarMenu className="gap-0.5">
                {items.map((item) => {
                    const isActive = item.exact
                        ? pathname === item.href
                        : pathname === item.href || pathname.startsWith(item.href + '/')

                    return (
                        <SidebarMenuItem key={item.href}>
                            <SidebarMenuButton
                                asChild
                                isActive={isActive}
                                tooltip={item.title}
                                className={`
                  h-10 px-3 rounded-xl font-medium text-sm transition-all duration-150
                  ${isActive
                                        ? 'bg-[#EEF0FF] text-brand font-semibold'
                                        : 'text-[#374151] hover:bg-[#F3F4F6] hover:text-[#111827]'
                                    }
                `}
                            >
                                <Link href={item.href} className="flex items-center gap-3">
                                    <item.icon
                                        className={`w-4.5 h-4.5 shrink-0 ${isActive ? 'text-brand' : 'text-[#6B7280]'
                                            }`}
                                    />
                                    <span className="truncate">{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    )
                })}
            </SidebarMenu>
        </SidebarGroup>
    )
}