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
import { SidebarGroup, SidebarMenu, SidebarMenuItem } from '@/components/ui/sidebar'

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
            <SidebarMenu className="gap-0">
                {items.map((item) => {
                    const isActive = item.exact
                        ? pathname === item.href
                        : pathname === item.href || pathname.startsWith(item.href + '/')

                    return (
                        <SidebarMenuItem key={item.href} className="relative">
                            {/* Active right-border indicator — absolutely positioned on the right edge */}
                            {isActive && (
                                <div
                                    className="absolute right-0 top-1 bottom-1 w-0.75 rounded-l-full"
                                    style={{ background: '#6C47FF' }}
                                />
                            )}

                            <Link
                                href={item.href}
                                className={`
                  flex items-center gap-3 h-10 px-3 mx-1 rounded-md text-sm
                  transition-colors duration-150 select-none outline-none
                  ${isActive
                                        ? 'bg-[#F5F3FF] text-[#6C47FF] font-semibold'
                                        : 'text-[#6B7280] font-medium hover:bg-[#F3F4F6] hover:text-[#111827]'
                                    }
                `}
                            >
                                <item.icon
                                    className={`w-4.5 h-4.5 shrink-0 transition-colors duration-150 ${isActive ? 'text-[#6C47FF]' : 'text-[#9CA3AF] group-hover:text-[#374151]'
                                        }`}
                                />
                                {/* Label hidden when sidebar collapses to icon-only */}
                                <span className="truncate group-data-[collapsible=icon]:hidden">
                                    {item.title}
                                </span>
                            </Link>
                        </SidebarMenuItem>
                    )
                })}
            </SidebarMenu>
        </SidebarGroup>
    )
}