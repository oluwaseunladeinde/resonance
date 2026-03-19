/**
 * lib/interview/generate-summary.ts
 * ---------------------------------------------------------------------------
 * Calls the Anthropic Claude API to generate a structured candidate summary
 * from the interview transcript.
 *
 * Uses Claude claude-sonnet-4-20250514 with JSON-mode output.
 * Called server-side only — never from the browser.
 *
 * INPUT:  Full transcript (AI questions + candidate answers), job details
 * OUTPUT: InterviewSummary — score, recommendation, strengths, concerns,
 *         per-question scores
 */

import type { InterviewSummary, QuestionSummary, Recommendation } from './types'

type TranscriptTurn = {
    speaker: 'ai' | 'candidate'
    text: string
}

type GenerateSummaryInput = {
    candidateName: string
    jobTitle: string
    jobDescription: string | null
    transcript: TranscriptTurn[]
    callDurationSecs: number
    customSystemPrompt?: string   // from AI prompt settings — prepended to evaluation prompt
    interviewTone?: string   // used to adjust evaluation framing
}

// ─── Build the prompt ─────────────────────────────────────────────────────────

function buildPrompt(input: GenerateSummaryInput): string {
    const {
        candidateName, jobTitle, jobDescription,
        transcript, callDurationSecs,
        customSystemPrompt, interviewTone,
    } = input

    const pairs: { question: string; answer: string }[] = []
    let lastQuestion = ''

    for (const turn of transcript) {
        if (turn.speaker === 'ai' && !turn.text.includes('Hi ') && !turn.text.includes('Thank you')) {
            lastQuestion = turn.text
        } else if (turn.speaker === 'candidate' && lastQuestion) {
            pairs.push({ question: lastQuestion, answer: turn.text })
            lastQuestion = ''
        }
    }

    const qaPairs = pairs
        .map((p, i) => `Q${i + 1}: ${p.question}\nA${i + 1}: ${p.answer || '(no response)'}`)
        .join('\n\n')

    const durationMins = Math.round(callDurationSecs / 60)

    // Custom prompt overrides the system persona block if provided
    const systemBlock = customSystemPrompt?.trim()
        ? customSystemPrompt.trim()
        : `You are an expert recruiter evaluating a candidate's AI screening interview.`

    // Tone adjustment sentence
    const toneNote = interviewTone === 'friendly'
        ? 'Use an encouraging, empathetic tone in your assessment.'
        : interviewTone === 'formal'
            ? 'Use precise, formal language throughout your assessment.'
            : interviewTone === 'conversational'
                ? 'Use a clear, conversational tone in your assessment.'
                : 'Be direct and objective in your assessment.'

    return `${systemBlock}

CANDIDATE: ${candidateName}
ROLE: ${jobTitle}
${jobDescription ? `JOB DESCRIPTION: ${jobDescription}\n` : ''}INTERVIEW DURATION: ${durationMins} minutes

TRANSCRIPT:
${qaPairs}

${toneNote}

Evaluate this candidate and respond ONLY with a valid JSON object — no markdown, no code fences, no preamble. Use exactly this structure:

{
  "overallScore": <integer 0-100>,
  "recommendation": <"strong_yes" | "yes" | "maybe" | "no">,
  "summary": "<2-3 sentence overview of the candidate's performance and fit>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "concerns": ["<concern 1>", "<concern 2>"],
  "questionScores": [
    {
      "question": "<exact question text>",
      "answer": "<brief summary of candidate's answer>",
      "score": <integer 0-100>,
      "notes": "<one sentence rationale for this score>"
    }
  ]
}

Scoring guidelines:
- 80–100: Exceptional — exceeds expectations, concrete examples, clear expertise
- 60–79:  Good — meets expectations, relevant experience, minor gaps
- 40–59:  Mixed — some relevant experience but notable gaps or vague answers
- 0–39:   Poor — does not meet requirements, very weak or no answers

Recommendation guidelines:
- strong_yes: Score ≥ 85, excellent across the board
- yes:        Score 65–84, solid candidate worth interviewing
- maybe:      Score 45–64, potential but significant gaps
- no:         Score < 45, does not meet minimum requirements

Recruiters rely on this to make decisions.`
}

// ─── Main export ─────────────────────────────────────────────────────────────

export async function generateInterviewSummary(
    input: GenerateSummaryInput
): Promise<InterviewSummary> {
    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
        throw new Error('ANTHROPIC_API_KEY is not set')
    }

    const prompt = buildPrompt(input)

    const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 1500,
            messages: [
                { role: 'user', content: prompt }
            ],
        }),
    })

    if (!response.ok) {
        const err = await response.text().catch(() => '')
        throw new Error(`Claude API error ${response.status}: ${err}`)
    }

    const data = await response.json()
    const raw = data.content?.[0]?.text ?? ''

    // Strip markdown fences if Claude adds them despite the instruction
    const cleaned = raw
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/, '')
        .trim()

    let parsed: Partial<InterviewSummary>
    try {
        parsed = JSON.parse(cleaned)
    } catch {
        throw new Error(`Failed to parse Claude response as JSON: ${raw.slice(0, 200)}`)
    }

    // Validate and normalise
    const overallScore = Math.max(0, Math.min(100, Number(parsed.overallScore ?? 50)))
    const recommendation = (
        ['strong_yes', 'yes', 'maybe', 'no'].includes(parsed.recommendation ?? '')
            ? parsed.recommendation
            : overallScore >= 85 ? 'strong_yes'
                : overallScore >= 65 ? 'yes'
                    : overallScore >= 45 ? 'maybe'
                        : 'no'
    ) as Recommendation

    const summary: InterviewSummary = {
        overallScore,
        recommendation,
        summary: parsed.summary ?? 'No summary generated.',
        strengths: parsed.strengths ?? [],
        concerns: parsed.concerns ?? [],
        questionScores: (parsed.questionScores ?? []).map((qs): QuestionSummary => ({
            question: qs.question ?? '',
            answer: qs.answer ?? '',
            score: Math.max(0, Math.min(100, Number(qs.score ?? 50))),
            notes: qs.notes ?? '',
        })),
        generatedAt: new Date().toISOString(),
    }

    return summary
}