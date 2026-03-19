/**
 * app/(dashboard)/settings/page.tsx — Server component wrapper.
 * Loads current settings + user profile from the DB, then passes them to the
 * client component that renders the 5-tab UI.
 */
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { syncUser } from '@/lib/actions/sync-user'
import { getSettings } from '@/lib/settings/service'
import { SettingsClient } from '@/components/dashboard/settings-client'

export default async function SettingsPage() {
    const { userId: clerkId } = await auth()
    if (!clerkId) redirect('/sign-in')

    const user = await syncUser()
    if (!user) redirect('/sign-in')

    const settings = await getSettings(user.id)

    return (
        <SettingsClient
            initialSettings={settings}
            userEmail={user.email}
            userName={user.name ?? ''}
        />
    )
}