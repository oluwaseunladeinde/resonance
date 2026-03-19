/**
 * app/api/settings/route.ts
 * ---------------------------------------------------------------------------
 * GET  /api/settings  — returns the recruiter's fully-resolved settings
 * PUT  /api/settings  — saves a partial settings patch (merges server-side)
 *
 * Both endpoints require a valid Clerk session (protected via auth()).
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { syncUser } from '@/lib/actions/sync-user'
import { getSettings, putSettings } from '@/lib/settings/service'
import type { RecruiterSettings } from '@/lib/settings/types'

export async function GET() {
    const { userId: clerkId } = await auth()
    if (!clerkId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await syncUser()
    if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const settings = await getSettings(user.id)
    return NextResponse.json(settings)
}

export async function PUT(req: NextRequest) {
    const { userId: clerkId } = await auth()
    if (!clerkId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await syncUser()
    if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    let patch: RecruiterSettings
    try {
        patch = await req.json()
    } catch {
        return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
    }

    await putSettings(user.id, patch)
    return NextResponse.json({ success: true })
}