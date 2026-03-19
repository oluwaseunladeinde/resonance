/**
 * lib/settings/types.ts
 * ---------------------------------------------------------------------------
 * TypeScript shape for the recruiter_settings.settings JSONB column.
 * ALL fields are optional — missing fields fall back to DEFAULTS at read-time.
 * Never add required fields here; doing so would break old rows.
 */

// ─── Interview Settings ───────────────────────────────────────────────────────

export type InterviewSettings = {
    questionCounts: {
        screening: number   // default 6
        technical: number   // default 8
        hr: number   // default 5
    }
    durationLimitMins: number    // default 30
    autoEndAfterLastQuestion: boolean   // default true
    allowCandidateSkip: boolean   // default false
    silenceTimeoutSecs: number    // default 10
}

// ─── AI Prompt Settings ───────────────────────────────────────────────────────

export type AIPromptSettings = {
    interviewerName: string   // default "Alicia"
    interviewTone: 'professional' | 'friendly' | 'formal' | 'conversational'
    customSystemPrompt: string   // default ""
    screeningPrompt: string   // default ""
    technicalPrompt: string   // default ""
    hrPrompt: string   // default ""
    closingMessage: string   // default built-in message
}

// ─── Email & Invite Settings ──────────────────────────────────────────────────

export type EmailSettings = {
    companyName: string   // default ""
    companyLogoUrl: string   // default ""
    senderName: string   // default "Resonance AI"
    customSubject: string   // default ""
    emailBodyIntro: string   // default ""
    replyToEmail: string   // default ""
    inviteExpiryDays: number   // default 7
}

// ─── Notification Settings ────────────────────────────────────────────────────

export type NotificationSettings = {
    emailOnComplete: boolean   // default true
    notificationEmail: string    // default "" (falls back to profile email)
    dailyDigest: boolean   // default false
    lowScoreAlert: boolean   // default false
    lowScoreThreshold: number    // default 40 (0-100)
}

// ─── Company Profile ──────────────────────────────────────────────────────────

export type CompanyProfile = {
    companyName: string   // default ""
    industry: string   // default ""
    companySize: string   // default ""
    defaultLocation: string   // default ""
    defaultCurrency: string   // default "USD"
    timezone: string   // default "UTC"
}

// ─── Root settings object ─────────────────────────────────────────────────────

export type RecruiterSettings = {
    interview?: Partial<InterviewSettings>
    aiPrompt?: Partial<AIPromptSettings>
    email?: Partial<EmailSettings>
    notifications?: Partial<NotificationSettings>
    company?: Partial<CompanyProfile>
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

export const DEFAULT_INTERVIEW: InterviewSettings = {
    questionCounts: { screening: 6, technical: 8, hr: 5 },
    durationLimitMins: 30,
    autoEndAfterLastQuestion: true,
    allowCandidateSkip: false,
    silenceTimeoutSecs: 10,
}

export const DEFAULT_AI_PROMPT: AIPromptSettings = {
    interviewerName: 'Alicia',
    interviewTone: 'professional',
    customSystemPrompt: '',
    screeningPrompt: '',
    technicalPrompt: '',
    hrPrompt: '',
    closingMessage: '',
}

export const DEFAULT_EMAIL: EmailSettings = {
    companyName: '',
    companyLogoUrl: '',
    senderName: 'Resonance AI',
    customSubject: '',
    emailBodyIntro: '',
    replyToEmail: '',
    inviteExpiryDays: 7,
}

export const DEFAULT_NOTIFICATIONS: NotificationSettings = {
    emailOnComplete: true,
    notificationEmail: '',
    dailyDigest: false,
    lowScoreAlert: false,
    lowScoreThreshold: 40,
}

export const DEFAULT_COMPANY: CompanyProfile = {
    companyName: '',
    industry: '',
    companySize: '',
    defaultLocation: '',
    defaultCurrency: 'USD',
    timezone: 'UTC',
}

// ─── Merge helper — applies defaults for any missing keys ─────────────────────

export function resolveSettings(raw: RecruiterSettings): {
    interview: InterviewSettings
    aiPrompt: AIPromptSettings
    email: EmailSettings
    notifications: NotificationSettings
    company: CompanyProfile
} {
    return {
        interview: {
            ...DEFAULT_INTERVIEW,
            ...raw.interview,
            questionCounts: {
                ...DEFAULT_INTERVIEW.questionCounts,
                ...raw.interview?.questionCounts,
            },
        },
        aiPrompt: { ...DEFAULT_AI_PROMPT, ...raw.aiPrompt },
        email: { ...DEFAULT_EMAIL, ...raw.email },
        notifications: { ...DEFAULT_NOTIFICATIONS, ...raw.notifications },
        company: { ...DEFAULT_COMPANY, ...raw.company },
    }
}