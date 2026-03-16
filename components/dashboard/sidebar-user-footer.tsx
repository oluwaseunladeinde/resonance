'use client'

/**
 * components/dashboard/sidebar-user-footer.tsx
 * ---------------------------------------------------------------------------
 * Sidebar footer with:
 *  - User avatar (initials fallback if no image)
 *  - Name + email (hidden when collapsed)
 *  - MoreHorizontal trigger → DropdownMenu with profile actions
 *
 * Uses Clerk's useClerk() for sign-out so we stay in the Clerk session flow.
 * All other actions are placeholder hrefs — replace with real routes.
 */

import { useClerk } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { User, CreditCard, Settings, LogOut, ChevronsUpDown, Sparkles } from 'lucide-react'
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuGroup,
    DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from '@/components/ui/sidebar'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

interface Props {
    user: { name: string | null; email: string; avatarUrl: string | null }
}

function getInitials(name: string | null, email: string) {
    if (name) {
        const parts = name.trim().split(' ')
        return parts.length >= 2
            ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
            : parts[0].slice(0, 2).toUpperCase()
    }
    return email.slice(0, 2).toUpperCase()
}

export function SidebarUserFooter({ user }: Props) {
    const { signOut } = useClerk()
    const router = useRouter()
    const { isMobile } = useSidebar()
    const initials = getInitials(user.name, user.email)
    const displayName = user.name ?? user.email

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            className="w-full rounded-xl px-2 py-2 h-auto
                hover:bg-[#F3F4F6] data-[state=open]:bg-[#F3F4F6]
                transition-colors duration-150"
                        >
                            <Avatar className="h-8 w-8 rounded-lg shrink-0">
                                <AvatarImage src={user.avatarUrl ?? undefined} alt={displayName} />
                                <AvatarFallback className="rounded-lg bg-brand text-white text-xs font-bold">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>

                            <div className="flex-1 min-w-0 text-left group-data-[collapsible=icon]:hidden">
                                <p className="text-sm font-semibold text-[#111827] truncate leading-tight">
                                    {displayName}
                                </p>
                                <p className="text-[11px] text-[#9CA3AF] truncate leading-tight mt-0.5">
                                    {user.email}
                                </p>
                            </div>

                            <ChevronsUpDown className="w-4 h-4 text-[#9CA3AF] shrink-0 group-data-[collapsible=icon]:hidden" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        className="w-60 rounded-xl border border-[#E5E7EB] bg-white shadow-lg p-1"
                        side={isMobile ? 'bottom' : 'right'}
                        align="end"
                        sideOffset={8}
                    >
                        {/* Identity header */}
                        <DropdownMenuLabel className="px-3 py-2.5">
                            <div className="flex items-center gap-3">
                                <Avatar className="h-9 w-9 rounded-lg">
                                    <AvatarImage src={user.avatarUrl ?? undefined} alt={displayName} />
                                    <AvatarFallback className="rounded-lg bg-brand text-white text-xs font-bold">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-[#111827] truncate">{displayName}</p>
                                    <p className="text-xs text-[#9CA3AF] truncate">{user.email}</p>
                                </div>
                            </div>
                        </DropdownMenuLabel>

                        <DropdownMenuSeparator className="bg-[#F3F4F6] mx-1" />

                        {/* Upgrade — highlighted */}
                        <DropdownMenuGroup>
                            <DropdownMenuItem
                                className="gap-3 px-3 py-2.5 rounded-lg cursor-pointer
                  text-brand hover:bg-[#EEF0FF] focus:bg-[#EEF0FF]
                  transition-colors duration-150"
                                onClick={() => router.push('/dashboard/upgrade')}
                            >
                                <Sparkles className="w-4 h-4 shrink-0" />
                                <span className="font-semibold text-sm">Upgrade Plan</span>
                            </DropdownMenuItem>
                        </DropdownMenuGroup>

                        <DropdownMenuSeparator className="bg-[#F3F4F6] mx-1" />

                        <DropdownMenuGroup>
                            <DropdownMenuItem
                                className="gap-3 px-3 py-2.5 rounded-lg cursor-pointer
                  text-[#374151] hover:bg-[#F3F4F6] focus:bg-[#F3F4F6]
                  transition-colors duration-150"
                                onClick={() => router.push('/dashboard/profile')}
                            >
                                <User className="w-4 h-4 shrink-0 text-[#9CA3AF]" />
                                <span className="text-sm">My Profile</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                                className="gap-3 px-3 py-2.5 rounded-lg cursor-pointer
                  text-[#374151] hover:bg-[#F3F4F6] focus:bg-[#F3F4F6]
                  transition-colors duration-150"
                                onClick={() => router.push('/dashboard/settings')}
                            >
                                <Settings className="w-4 h-4 shrink-0 text-[#9CA3AF]" />
                                <span className="text-sm">Account Settings</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                                className="gap-3 px-3 py-2.5 rounded-lg cursor-pointer
                  text-[#374151] hover:bg-[#F3F4F6] focus:bg-[#F3F4F6]
                  transition-colors duration-150"
                                onClick={() => router.push('/dashboard/billing')}
                            >
                                <CreditCard className="w-4 h-4 shrink-0 text-[#9CA3AF]" />
                                <span className="text-sm">Billing</span>
                            </DropdownMenuItem>
                        </DropdownMenuGroup>

                        <DropdownMenuSeparator className="bg-[#F3F4F6] mx-1" />

                        <DropdownMenuItem
                            className="gap-3 px-3 py-2.5 rounded-lg cursor-pointer
                text-red-500 hover:bg-red-50 focus:bg-red-50
                transition-colors duration-150"
                            onClick={async () => { await signOut(); router.push('/') }}
                        >
                            <LogOut className="w-4 h-4 shrink-0" />
                            <span className="text-sm font-medium">Sign out</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    )
}