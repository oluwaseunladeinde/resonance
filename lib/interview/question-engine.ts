/**
 * lib/interview/question-engine.ts
 * ---------------------------------------------------------------------------
 * Generates 6–8 interview questions from job title and description.
 * Uses smart template banks keyed by role category — no external AI API needed.
 *
 * STRUCTURE OF EVERY INTERVIEW:
 *  1. Warm-up greeting  (always first, not counted in 6–8)
 *  2. Background        (1–2 questions — always included)
 *  3. Role-specific     (2–3 questions — matched from title keywords)
 *  4. Behavioural       (2 questions — always included, STAR-style)
 *  5. Closing           (1 question — always last)
 *
 * Total: 6–8 substantive questions + opening greeting.
 */

export type InterviewQuestion = {
    id: number
    text: string
    category: 'greeting' | 'background' | 'technical' | 'behavioural' | 'closing'
}

// ─── Template banks ──────────────────────────────────────────────────────────

const BACKGROUND_QUESTIONS = [
    "Could you start by introducing yourself and giving me a brief overview of your background?",
    "Can you walk me through your most recent role and what your day-to-day responsibilities looked like?",
    "What motivated you to apply for this position, and why are you looking for a new opportunity?",
    "How many years of relevant experience do you have, and what industries have you worked in?",
]

const BEHAVIOURAL_QUESTIONS = [
    "Can you describe a time when you had to work under significant pressure or a tight deadline? How did you handle it?",
    "Tell me about a situation where you disagreed with a colleague or manager. How did you resolve it?",
    "Give me an example of a project where you had to learn something completely new. How did you approach that?",
    "Tell me about a time you made a mistake at work. What happened and what did you learn from it?",
    "Describe a situation where you had to persuade others to see your point of view. What was your approach?",
]

const CLOSING_QUESTIONS = [
    "Do you have any questions for us about the role or what working here looks like?",
    "Is there anything about your background or skills that we haven't covered that you'd like us to know?",
    "What would success look like for you in the first 90 days in this role?",
]

// ─── Role-specific question banks ────────────────────────────────────────────

const ROLE_BANKS: Record<string, string[]> = {
    engineering: [
        "Can you describe a complex technical problem you've solved recently and walk me through your approach?",
        "How do you approach code reviews — both giving and receiving feedback?",
        "Tell me about your experience with system design. Can you walk through how you'd design a scalable API?",
        "How do you handle technical debt in a codebase you're responsible for?",
        "What's your approach to writing tests, and how do you decide what needs test coverage?",
        "Can you describe your experience with CI/CD pipelines and deployment practices?",
    ],
    product: [
        "How do you prioritise features when you have competing stakeholder demands?",
        "Can you walk me through a product decision you made that didn't go as planned, and what you learned?",
        "How do you balance short-term business goals with long-term product vision?",
        "Describe how you gather user insights and translate them into product requirements.",
        "How do you measure the success of a product feature after launch?",
    ],
    design: [
        "Walk me through your design process from initial brief to final delivery.",
        "How do you handle feedback from stakeholders that conflicts with best UX practice?",
        "Can you describe a time when data or user testing changed your design direction?",
        "How do you approach designing for accessibility?",
        "Tell me about a project where you had to balance aesthetics with usability constraints.",
    ],
    management: [
        "How do you set goals for your team, and how do you track progress against them?",
        "Describe how you handle underperformance on your team.",
        "How do you build trust with a new team when stepping into a leadership role?",
        "Tell me about a time you had to make a difficult people decision. How did you approach it?",
        "How do you foster collaboration across different teams or departments?",
    ],
    sales: [
        "Walk me through your typical sales process from prospecting to close.",
        "How do you handle objections from a prospect who is hesitant about pricing?",
        "Tell me about your largest deal and what made it successful.",
        "How do you manage your pipeline and prioritise which deals to focus on?",
        "Describe how you build long-term relationships with clients after the initial sale.",
    ],
    marketing: [
        "Can you walk me through a campaign you led from strategy to execution?",
        "How do you measure the ROI of a marketing campaign?",
        "Describe how you'd approach launching a new product in a competitive market.",
        "How do you stay current with changing platform algorithms and audience behaviour?",
        "Tell me about a time a campaign underperformed. What did you do?",
    ],
    data: [
        "Can you describe a data project where your analysis directly influenced a business decision?",
        "How do you approach cleaning and validating a dataset before analysis?",
        "What tools and languages are you most comfortable with for data analysis and visualisation?",
        "Tell me about a time you had to communicate a complex data finding to a non-technical audience.",
        "How do you handle missing or inconsistent data in your datasets?",
    ],
    operations: [
        "Can you describe a process you improved that had measurable impact on efficiency?",
        "How do you prioritise when you have multiple operational fires at the same time?",
        "Tell me about your experience working cross-functionally to implement a new process.",
        "How do you measure operational performance and identify areas for improvement?",
        "Describe a time you had to scale an operation significantly. What challenges did you face?",
    ],
    finance: [
        "Can you walk me through your experience with financial modelling or forecasting?",
        "How do you approach variance analysis when actuals differ significantly from budget?",
        "Describe your experience presenting financial data to senior leadership or the board.",
        "How do you ensure accuracy and integrity in the financial reports you produce?",
        "Tell me about a time you identified a cost-saving opportunity. How did you action it?",
    ],
    hr: [
        "How do you approach building a positive company culture, especially in a distributed team?",
        "Can you describe your experience managing a complex employee relations issue?",
        "Walk me through your end-to-end recruitment process for a senior hire.",
        "How do you measure the effectiveness of HR programmes and initiatives?",
        "Tell me about a time you had to balance employee needs with business constraints.",
    ],
    customer: [
        "Can you describe how you handle an angry or frustrated customer?",
        "Tell me about a time you went above and beyond to resolve a customer issue.",
        "How do you prioritise support tickets when you're managing a high-volume queue?",
        "Describe your experience with CRM tools and how you use data to improve customer outcomes.",
        "How do you contribute to reducing the volume of recurring support issues?",
    ],
}

// ─── Role detector ────────────────────────────────────────────────────────────

function detectRoleCategory(jobTitle: string, description: string | null): string {
    const text = `${jobTitle} ${description ?? ''}`.toLowerCase()

    const KEYWORDS: Record<string, string[]> = {
        engineering: ['engineer', 'developer', 'software', 'backend', 'frontend', 'fullstack',
            'devops', 'infrastructure', 'architect', 'sre', 'mobile', 'ios', 'android'],
        product: ['product manager', 'product owner', 'pm ', 'product lead', 'product director'],
        design: ['design', 'ux', 'ui ', 'user experience', 'visual', 'creative', 'figma'],
        management: ['manager', 'director', 'vp ', 'head of', 'lead', 'team lead', 'cto', 'coo'],
        sales: ['sales', 'account executive', 'business development', 'sdr', 'bdr', 'revenue'],
        marketing: ['marketing', 'growth', 'seo', 'content', 'brand', 'digital', 'campaigns'],
        data: ['data', 'analyst', 'analytics', 'scientist', 'ml ', 'machine learning', 'bi '],
        operations: ['operations', 'ops', 'logistics', 'supply chain', 'process', 'programme'],
        finance: ['finance', 'financial', 'accounting', 'accountant', 'cfo', 'controller', 'fp&a'],
        hr: ['hr ', 'human resources', 'people', 'talent', 'recruiting', 'recruiter'],
        customer: ['customer success', 'support', 'service', 'client', 'helpdesk'],
    }

    for (const [category, keywords] of Object.entries(KEYWORDS)) {
        if (keywords.some(kw => text.includes(kw))) return category
    }

    return 'general'
}

// ─── Shuffle helper ───────────────────────────────────────────────────────────

function pickRandom<T>(arr: T[], count: number): T[] {
    const shuffled = [...arr].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, count)
}

// ─── Main export ──────────────────────────────────────────────────────────────

export type InterviewScriptOptions = {
    interviewerName?: string   // from AI prompt settings, default "Alicia"
    closingMessage?: string   // from AI prompt settings, default built-in
    questionCounts?: {
        screening?: number
        technical?: number
        hr?: number
    }
    interviewType?: 'screening' | 'technical' | 'hr'
}

export function generateInterviewScript(
    candidateName: string,
    jobTitle: string,
    description: string | null,
    options: InterviewScriptOptions = {},
): InterviewQuestion[] {
    const {
        interviewerName = 'Alicia',
        closingMessage,
        questionCounts = {},
        interviewType = 'screening',
    } = options

    const category = detectRoleCategory(jobTitle, description)
    const roleBank = ROLE_BANKS[category] ?? ROLE_BANKS['engineering']

    // Question counts per type from settings (with hard defaults)
    const targetCounts = {
        screening: questionCounts.screening ?? 6,
        technical: questionCounts.technical ?? 8,
        hr: questionCounts.hr ?? 5,
    }
    const targetTotal = targetCounts[interviewType]

    // Distribute questions: background(2) + role-specific + behavioural(2) + closing(1)
    // role-specific fills the remaining slots
    const fixedCount = 2 + 2 + 1  // background + behavioural + closing
    const roleCount = Math.max(1, targetTotal - fixedCount)

    const questions: InterviewQuestion[] = []
    let id = 0

    // 1. Greeting — uses the AI interviewer name from settings
    const greeting =
        `Hi ${candidateName}, welcome! I'm ${interviewerName}, your AI interviewer from Resonance. ` +
        `We're here today to chat about the ${jobTitle} position. ` +
        `This will take around 20 to 30 minutes. I'll ask you a series of questions, ` +
        `and please take your time with each answer. Ready to begin? Let's get started!`

    questions.push({ id: id++, text: greeting, category: 'greeting' })

    // 2. Background — always 2
    pickRandom(BACKGROUND_QUESTIONS, 2).forEach(text => {
        questions.push({ id: id++, text, category: 'background' })
    })

    // 3. Role-specific — fills remaining slots
    pickRandom(roleBank, roleCount).forEach(text => {
        questions.push({ id: id++, text, category: 'technical' })
    })

    // 4. Behavioural — always 2
    pickRandom(BEHAVIOURAL_QUESTIONS, 2).forEach(text => {
        questions.push({ id: id++, text, category: 'behavioural' })
    })

    // 5. Closing — always last, uses custom closing if provided
    const closing = closingMessage?.trim()
        ? closingMessage.trim()
        : pickRandom(CLOSING_QUESTIONS, 1)[0]

    questions.push({ id: id++, text: closing, category: 'closing' })

    return questions
}