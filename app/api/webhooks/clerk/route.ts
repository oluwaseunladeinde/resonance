/**
 * app/api/webhooks/clerk/route.ts
 * ---------------------------------------------------------------------------
 * Keeps our `users` table in sync with Clerk.
 *
 * SETUP:
 * 1. Install svix:  npm install svix
 * 2. In Clerk Dashboard → Webhooks → Add Endpoint:
 *      URL: https://your-domain.com/api/webhooks/clerk
 *      Events: user.created, user.updated, user.deleted
 * 3. Copy the Signing Secret → CLERK_WEBHOOK_SECRET in .env.local
 */

import { NextRequest, NextResponse } from 'next/server'
import { Webhook } from 'svix'
import { db, users } from '@/lib/db'
import { eq } from 'drizzle-orm'

type ClerkUserPayload = {
    id: string
    email_addresses: { email_address: string; id: string }[]
    primary_email_address_id: string
    first_name: string | null
    last_name: string | null
    image_url: string | null
    public_metadata: Record<string, unknown>
}

type WebhookEvent =
    | { type: 'user.created'; data: ClerkUserPayload }
    | { type: 'user.updated'; data: ClerkUserPayload }
    | { type: 'user.deleted'; data: { id: string } }

// ─── helpers ─────────────────────────────────────────────────────────────────

function getPrimaryEmail(payload: ClerkUserPayload): string {
    const primary = payload.email_addresses.find(
        (e) => e.id === payload.primary_email_address_id
    )
    return primary?.email_address ?? payload.email_addresses[0]?.email_address ?? ''
}

function getFullName(payload: ClerkUserPayload): string {
    return [payload.first_name, payload.last_name].filter(Boolean).join(' ') || ''
}

// ─── route handler ───────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
    const secret = process.env.CLERK_WEBHOOK_SECRET

    if (!secret) {
        console.error('CLERK_WEBHOOK_SECRET is not set')
        return NextResponse.json({ error: 'Server misconfiguration' }, { status: 500 })
    }

    // Verify the webhook signature using svix
    const svix_id = req.headers.get('svix-id')
    const svix_timestamp = req.headers.get('svix-timestamp')
    const svix_signature = req.headers.get('svix-signature')

    if (!svix_id || !svix_timestamp || !svix_signature) {
        return NextResponse.json({ error: 'Missing svix headers' }, { status: 400 })
    }

    const body = await req.text()

    let event: WebhookEvent
    try {
        const wh = new Webhook(secret)
        event = wh.verify(body, {
            'svix-id': svix_id,
            'svix-timestamp': svix_timestamp,
            'svix-signature': svix_signature,
        }) as WebhookEvent
    } catch {
        return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 })
    }

    // ── user.created ────────────────────────────────────────────────────────────
    if (event.type === 'user.created') {
        const { data } = event
        await db.insert(users).values({
            clerkId: data.id,
            email: getPrimaryEmail(data),
            name: getFullName(data),
            avatarUrl: data.image_url,
        })
            .onConflictDoNothing()   // idempotent — safe to retry
    }

    // ── user.updated ────────────────────────────────────────────────────────────
    if (event.type === 'user.updated') {
        const { data } = event
        await db
            .update(users)
            .set({
                email: getPrimaryEmail(data),
                name: getFullName(data),
                avatarUrl: data.image_url,
                updatedAt: new Date(),
            })
            .where(eq(users.clerkId, data.id))
    }

    // ── user.deleted ────────────────────────────────────────────────────────────
    if (event.type === 'user.deleted') {
        // Cascade deletes jobs → candidates → screenings via FK constraints
        await db.delete(users).where(eq(users.clerkId, event.data.id))
    }

    return NextResponse.json({ received: true }, { status: 200 })
}