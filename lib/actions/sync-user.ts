/**
 * lib/actions/sync-user.ts
 * ---------------------------------------------------------------------------
 * Server Action — called once from the dashboard on first load.
 *
 * WHY THIS EXISTS (alongside the webhook):
 * The Clerk webhook is the primary sync mechanism, but webhooks have
 * delivery latency — they can arrive seconds after the user is redirected
 * to /dashboard. For OAuth sign-ups especially, the user can land on the
 * dashboard before user.created has fired.
 *
 * This action is an idempotent safety net:
 *   1. Check if the user already exists in our DB (by clerk_id)
 *   2. If yes → return the existing row (no-op)
 *   3. If no  → insert them now
 *
 * It uses onConflictDoNothing() so it's safe to call on every dashboard
 * load — no duplicates, no errors on re-runs.
 */

'use server'

import { auth, currentUser } from '@clerk/nextjs/server'
import { db, users } from '@/lib/db'
import { eq } from 'drizzle-orm'
import type { User } from '@/lib/db/schema'

export async function syncUser(): Promise<User | null> {
    // auth() is the fast path — just verifies the session token
    const { userId } = await auth()
    if (!userId) return null

    // Check if already in our DB
    const existing = await db
        .select()
        .from(users)
        .where(eq(users.clerkId, userId))
        .limit(1)

    if (existing.length > 0) return existing[0]

    // Not in DB yet — fetch full profile from Clerk and insert
    let clerkUser = await currentUser()

    // Handle race condition: if currentUser() returns null, retry once after a short delay
    if (!clerkUser) {
        await new Promise(resolve => setTimeout(resolve, 200)) // 200ms delay
        clerkUser = await currentUser()
    }

    if (!clerkUser) return null

    const primaryEmail =
        clerkUser.emailAddresses.find(
            (e) => e.id === clerkUser.primaryEmailAddressId
        )?.emailAddress ??
        clerkUser.emailAddresses[0]?.emailAddress ??
        ''

    const fullName =
        [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') || null

    const [newUser] = await db
        .insert(users)
        .values({
            clerkId: clerkUser.id,
            email: primaryEmail,
            name: fullName || '',
            avatarUrl: clerkUser.imageUrl ?? null,
        })
        .onConflictDoNothing()
        .returning()

    return newUser ?? null
}
