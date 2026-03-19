/**
 * lib/settings/service.ts
 * ---------------------------------------------------------------------------
 * Server-side helpers to read and write recruiter settings.
 * Used by both the API route and any Server Component that needs settings.
 *
 * getSettings(userId)  — always returns fully-defaulted settings (never null)
 * putSettings(userId, patch) — upserts the settings row
 */

import { db, recruiterSettings } from '@/lib/db';
import { eq } from 'drizzle-orm';
import {
    resolveSettings,
    type RecruiterSettings,
} from './types';

export async function getSettings(userId: string): Promise<ReturnType<typeof resolveSettings>> {
    const rows = await db
        .select({ settings: recruiterSettings.settings })
        .from(recruiterSettings)
        .where(eq(recruiterSettings.userId, userId))
        .limit(1)

    const raw = (rows[0]?.settings ?? {}) as RecruiterSettings
    return resolveSettings(raw)
}

export async function putSettings(
    userId: string,
    patch: RecruiterSettings,
): Promise<void> {
    // Merge with existing before saving so partial PUTs don't lose other tabs
    const existing = await db
        .select({ id: recruiterSettings.id, settings: recruiterSettings.settings })
        .from(recruiterSettings)
        .where(eq(recruiterSettings.userId, userId))
        .limit(1)

    if (existing.length === 0) {
        await db.insert(recruiterSettings).values({
            userId,
            settings: patch as object,
        })
    } else {
        const merged: RecruiterSettings = {
            ...(existing[0].settings as RecruiterSettings),
            ...patch,
            // Deep-merge nested objects
            interview: { ...(existing[0].settings as RecruiterSettings).interview, ...patch.interview },
            aiPrompt: { ...(existing[0].settings as RecruiterSettings).aiPrompt, ...patch.aiPrompt },
            email: { ...(existing[0].settings as RecruiterSettings).email, ...patch.email },
            notifications: { ...(existing[0].settings as RecruiterSettings).notifications, ...patch.notifications },
            company: { ...(existing[0].settings as RecruiterSettings).company, ...patch.company },
        }
        await db
            .update(recruiterSettings)
            .set({ settings: merged as object, updatedAt: new Date() })
            .where(eq(recruiterSettings.id, existing[0].id))
    }
} 