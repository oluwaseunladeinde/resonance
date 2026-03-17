/**
 * app/(dashboard)/layout.tsx
 *
 * KEY LAYOUT FIX:
 * The SidebarProvider renders a flex row container.
 * AppSidebar takes its natural width (16rem expanded / 3.5rem collapsed).
 * SidebarInset gets flex:1 and renders the rest of the page.
 * This is what pushes content to the right — NOT z-index or positioning.
 *
 * The previous bug: `style={{ background: '#F3F4F6' }}` was being passed
 * as a string instead of an object, breaking the component's own className.
 * Also the bg-ink class on SidebarInset was overriding bg-background.
 */

import { cookies } from 'next/headers'
import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { syncUser } from '@/lib/actions/sync-user'
import { AppSidebar } from '@/components/dashboard/app-sidebar'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { DashboardBreadcrumb } from '@/components/dashboard/shared/breadcrumb'

const SIDEBAR_COOKIE_NAME = 'sidebar_state'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { userId } = await auth()
    if (!userId) redirect('/sign-in')

    const user = await syncUser()
    const clerkUser = await currentUser()

    const sidebarUser = {
        name: user?.name ?? null,
        email: user?.email ?? '',
        avatarUrl: user?.avatarUrl ?? clerkUser?.imageUrl ?? null,
    }

    const cookieStore = await cookies()
    const sidebarCookie = cookieStore.get(SIDEBAR_COOKIE_NAME)
    const defaultOpen = sidebarCookie ? sidebarCookie.value === 'true' : true

    const initials = sidebarUser.name
        ? sidebarUser.name.trim().split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase()
        : sidebarUser.email.slice(0, 2).toUpperCase()

    return (
        // SidebarProvider renders: <div style="display:flex; min-height:100svh; width:100%">
        <SidebarProvider defaultOpen={defaultOpen}>

            {/* Sidebar — fixed width column, does NOT overlap content */}
            <AppSidebar user={sidebarUser} />

            {/*
        SidebarInset — flex:1, takes all remaining horizontal space.
        Must NOT have bg-ink or any dark bg class — use bg-[#F3F4F6] directly.
        bg-background also works since we set --background: #F3F4F6 in globals.css
      */}
            <SidebarInset className="bg-[#F3F4F6] min-h-screen">

                {/* ── Top header bar ─────────────────────────────────────────── */}
                <header
                    className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between
            px-4 bg-white border-b border-[#E5E7EB]"
                    style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}
                >
                    {/* Left: toggle + breadcrumb */}
                    <div className="flex items-center gap-2">
                        <SidebarTrigger
                            className="text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6]
                transition-colors duration-150 rounded-lg"
                        />
                        <Separator orientation="vertical" className="h-5 bg-[#E5E7EB]" />
                        <DashboardBreadcrumb />
                    </div>

                    {/* Right: user avatar */}
                    <Avatar className="h-9 w-9 cursor-pointer ring-2 ring-[#E5E7EB] hover:ring-[#6C47FF] transition-all">
                        <AvatarImage src={sidebarUser.avatarUrl ?? undefined} alt={sidebarUser.name ?? ''} />
                        <AvatarFallback
                            className="text-sm font-bold text-white"
                            style={{ background: 'linear-gradient(135deg, #6C47FF, #4F46E5)' }}
                        >
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                </header>

                {/* Page content */}
                <div className="flex flex-1 flex-col">
                    {children}
                </div>

            </SidebarInset>
        </SidebarProvider>
    )
}