/**
 * lib/interview/types.ts
 * ---------------------------------------------------------------------------
 * Shared types used by the summary generator, the API route,
 * and the recruiter-facing summary UI.
 */

export type Recommendation = 'strong_yes' | 'yes' | 'maybe' | 'no'

export type QuestionSummary = {
    question: string
    answer: string    // candidate's response (verbatim from transcript)
    score: number    // 0–100
    notes: string    // Claude's rationale for the score
}

export type InterviewSummary = {
    overallScore: number           // 0–100 weighted composite
    recommendation: Recommendation
    summary: string           // 2–3 sentence overview of the candidate
    strengths: string[]         // 3 bullet points
    concerns: string[]         // 1–3 bullet points (empty if strong_yes)
    questionScores: QuestionSummary[]
    generatedAt: string           // ISO timestamp
}

// Convenience: label + colour for each recommendation level
export const RECOMMENDATION_CONFIG: Record<
    Recommendation,
    { label: string; bg: string; text: string; border: string; dot: string }
> = {
    strong_yes: {
        label: 'Strong Yes',
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
        dot: 'bg-emerald-400',
    },
    yes: {
        label: 'Yes',
        bg: 'bg-blue-50',
        text: 'text-blue-700',
        border: 'border-blue-200',
        dot: 'bg-blue-400',
    },
    maybe: {
        label: 'Maybe',
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
        dot: 'bg-amber-400',
    },
    no: {
        label: 'No',
        bg: 'bg-red-50',
        text: 'text-red-700',
        border: 'border-red-200',
        dot: 'bg-red-400',
    },
}