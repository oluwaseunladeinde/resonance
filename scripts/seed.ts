/**
 * scripts/seed.ts
 * ---------------------------------------------------------------------------
 * Populates the database with realistic test data for end-to-end testing.
 *
 * USAGE:
 *   1. Open this file and replace YOUR_CLERK_USER_ID with your real Clerk ID.
 *      Find it at: https://dashboard.clerk.com → Users → click your user
 *      It looks like: user_2abc123defXXXXXXXXXXXXXXXX
 *
 *   2. Run:
 *        npm run db:seed
 *
 * WHAT IT CREATES:
 *   - 1 recruiter user (linked to your Clerk ID)
 *   - 2 jobs  (Senior Software Engineer, Product Manager)
 *   - 5 candidates across both jobs, one per pipeline status:
 *       • Sarah Chen       — pending    (interview link ready to test)
 *       • Marcus Webb      — calling    (AI currently on call)
 *       • Aisha Okonkwo    — screened   (completed, has AI summary + score)
 *       • James Thornton   — scheduled  (passed screening, interview booked)
 *       • Priya Mehta      — rejected   (did not meet threshold)
 *   - Screening rows for each candidate
 *       Sarah's screening has status 'initiated' → this is your LIVE TEST LINK
 *
 * IDEMPOTENT: Running it twice won't duplicate data. Existing rows are
 * detected by clerk_id / email and skipped.
 *
 * RESET: To start fresh, run:  npm run db:seed:reset
 */

import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

import { drizzle } from 'drizzle-orm/neon-http'
import { neon } from '@neondatabase/serverless'
import { eq } from 'drizzle-orm'
import {
    users, jobs, candidates, screenings,
} from '../lib/db/schema/index'

// ─────────────────────────────────────────────────────────────────────────────
// ⚠️  REPLACE THIS with your real Clerk user ID
//     Dashboard → https://dashboard.clerk.com → Users → click your account
//     Looks like: user_2abc123defXXXXXXXXXXXXXXXX
// ─────────────────────────────────────────────────────────────────────────────
const CLERK_USER_ID = 'user_3B21IAx0kiH9JsQ0SJVRMTSL5B4'
// ─────────────────────────────────────────────────────────────────────────────

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

// ─── DB client ───────────────────────────────────────────────────────────────

if (!process.env.DATABASE_URL) {
    console.error('❌  DATABASE_URL is not set in .env.local')
    process.exit(1)
}
if (CLERK_USER_ID === 'YOUR_CLERK_USER_ID') {
    console.error('❌  Replace YOUR_CLERK_USER_ID in scripts/seed.ts with your real Clerk user ID.')
    console.error('   Find it at: https://dashboard.clerk.com → Users → click your account')
    process.exit(1)
}

const sql = neon(process.env.DATABASE_URL)
const db = drizzle(sql)

// ─── Colour helpers (ANSI) ────────────────────────────────────────────────────
const green = (s: string) => `\x1b[32m${s}\x1b[0m`
const yellow = (s: string) => `\x1b[33m${s}\x1b[0m`
const cyan = (s: string) => `\x1b[36m${s}\x1b[0m`
const bold = (s: string) => `\x1b[1m${s}\x1b[0m`
const dim = (s: string) => `\x1b[2m${s}\x1b[0m`

// ─── Seed data definitions ────────────────────────────────────────────────────

// 2 jobs
const JOB_DEFINITIONS = [
    {
        title: 'Senior Software Engineer',
        department: 'Engineering',
        location: 'Remote',
        description: 'We are looking for a Senior Software Engineer to join our platform team. You will design, build, and maintain scalable backend services and APIs. You have strong expertise in distributed systems, are comfortable working across the stack, and care deeply about code quality and engineering best practices.',
        questions: [
            { id: 'q1', order: 1, question: 'Can you walk me through your experience with distributed systems and microservices?', rubric: 'Candidate clearly explains specific distributed system experience with concrete examples.', weight: 5 as const },
            { id: 'q2', order: 2, question: 'Describe a complex technical problem you solved recently and how you approached it.', rubric: 'Demonstrates systematic problem-solving, considers trade-offs, explains outcome.', weight: 4 as const },
            { id: 'q3', order: 3, question: 'How do you approach code reviews — both giving and receiving feedback?', rubric: 'Shows collaborative mindset, constructive communication, focus on learning.', weight: 3 as const },
            { id: 'q4', order: 4, question: 'What is your experience with CI/CD pipelines and deployment practices?', rubric: 'Explains automation tools used, deployment strategies, rollback approaches.', weight: 3 as const },
            { id: 'q5', order: 5, question: 'Tell me about a time you had to work under a tight deadline. How did you manage it?', rubric: 'Demonstrates prioritisation, communication under pressure, delivers despite constraints.', weight: 3 as const },
            { id: 'q6', order: 6, question: 'How do you handle technical debt in a codebase you are responsible for?', rubric: 'Balances short-term delivery with long-term maintainability, has a concrete approach.', weight: 3 as const },
        ],
    },
    {
        title: 'Product Manager',
        department: 'Product',
        location: 'New York, NY',
        description: 'We are hiring a Product Manager to own the roadmap for our core recruiting platform. You will work closely with engineering, design, and customer success to define and ship features that delight recruiters. Strong communication skills, customer empathy, and data-driven decision making are essential.',
        questions: [
            { id: 'q1', order: 1, question: 'How do you prioritise features when you have competing stakeholder demands?', rubric: 'Uses a clear framework, considers impact vs effort, communicates trade-offs clearly.', weight: 5 as const },
            { id: 'q2', order: 2, question: 'Walk me through a product decision you made that did not go as planned and what you learned.', rubric: 'Shows self-awareness, takes ownership, extracts actionable lessons.', weight: 4 as const },
            { id: 'q3', order: 3, question: 'How do you gather user insights and translate them into product requirements?', rubric: 'Mentions specific research methods, shows user empathy, ties insights to outcomes.', weight: 4 as const },
            { id: 'q4', order: 4, question: 'How do you measure the success of a product feature after launch?', rubric: 'Defines clear metrics, understands leading vs lagging indicators, iterates based on data.', weight: 4 as const },
            { id: 'q5', order: 5, question: 'Tell me about a time you had to align a cross-functional team around a difficult decision.', rubric: 'Demonstrates stakeholder management, builds consensus, maintains velocity.', weight: 3 as const },
        ],
    },
]

// Completed screening summary for Aisha (the 'screened' candidate)
const AISHA_SUMMARY = {
    overallScore: 88,
    recommendation: 'strong_yes',
    summary: 'Aisha is an exceptionally strong candidate for the Senior Software Engineer role. She demonstrated deep expertise in distributed systems with concrete production experience at scale, and her problem-solving approach was methodical and clear throughout the interview.',
    strengths: [
        'Extensive hands-on experience with distributed systems, including real-world incident handling and architectural trade-off decisions.',
        'Excellent communication — gave structured, concise answers with specific examples drawn from her 6 years of professional experience.',
        'Strong engineering values around code quality, testing, and CI/CD; clearly takes a long-term view on technical debt.',
    ],
    concerns: [
        'Limited exposure to the specific cloud provider mentioned in the job description (GCP) — she has worked primarily on AWS.',
    ],
    questionScores: [
        { question: 'Can you walk me through your experience with distributed systems and microservices?', answer: 'I spent three years at Stripe building event-driven microservices handling millions of transactions per day. I designed the retry and idempotency layer for their payment processing pipeline.', score: 95, notes: 'Exceptional — specific, production-scale experience with exactly the right systems.' },
        { question: 'Describe a complex technical problem you solved recently and how you approached it.', answer: 'We had a race condition in our distributed lock implementation that only surfaced under high load. I reproduced it in staging by load testing, identified the root cause in the lock expiry logic, and redesigned it using a lease-based approach.', score: 92, notes: 'Strong problem-solving narrative with clear diagnosis, fix, and outcome.' },
        { question: 'How do you approach code reviews — both giving and receiving feedback?', answer: 'For giving: I focus on the why behind suggestions rather than just what to change. For receiving: I treat every comment as a learning opportunity and never take it personally.', score: 85, notes: 'Thoughtful answer demonstrating strong engineering culture fit.' },
        { question: 'What is your experience with CI/CD pipelines and deployment practices?', answer: 'I have built GitHub Actions pipelines for three teams. We used feature flags for gradual rollouts and canary deployments to limit blast radius. Rollbacks were automated based on error rate thresholds.', score: 88, notes: 'Confident and detailed — clearly has ownership experience over deployment systems.' },
        { question: 'Tell me about a time you had to work under a tight deadline. How did you manage it?', answer: 'We had a critical bug during a product launch with three days to fix it. I immediately triaged to identify the minimal fix, communicated status to stakeholders daily, and we shipped a hotfix in 36 hours.', score: 82, notes: 'Good example with appropriate scope — shows calm under pressure.' },
        { question: 'How do you handle technical debt in a codebase you are responsible for?', answer: 'I maintain a debt register and dedicate roughly 20% of each sprint to paying it down. I advocate for this with product managers by framing debt as a velocity tax.', score: 86, notes: 'Mature approach — uses data to communicate debt impact to non-engineers.' },
    ],
    generatedAt: new Date().toISOString(),
}

// Completed screening summary for James (the 'scheduled' candidate — good but not exceptional)
const JAMES_SUMMARY = {
    overallScore: 71,
    recommendation: 'yes',
    summary: 'James is a solid candidate with relevant backend experience and a collaborative working style. He demonstrated good fundamentals in distributed systems and showed genuine enthusiasm for the role, though some answers lacked the depth and scale expected at a senior level.',
    strengths: [
        'Clear understanding of microservices architecture with 4 years of hands-on experience building backend APIs.',
        'Strong interpersonal skills — gave thoughtful answers about code review culture and cross-team collaboration.',
        'Proactive approach to technical debt with an established pattern of balancing short-term delivery against long-term maintainability.',
    ],
    concerns: [
        'Limited experience with very high-scale distributed systems; his largest system processed around 50K requests/day, whereas this role requires experience at 10x+ that scale.',
        'His answers on CI/CD were somewhat surface-level — he has used pipelines but has not owned the design of one.',
    ],
    questionScores: [
        { question: 'Can you walk me through your experience with distributed systems and microservices?', answer: 'I have built REST APIs and worked with a small microservices architecture at my current company. We use Kafka for async messaging between services and Redis for caching.', score: 68, notes: 'Good foundation but lacks the scale and depth expected at senior level.' },
        { question: 'Describe a complex technical problem you solved recently and how you approached it.', answer: 'We had a memory leak in our Node.js service under load. I used heap profiling to isolate the leak to an event listener that was not being cleaned up on request close.', score: 75, notes: 'Solid debugging example with clear methodology — appropriate level for a mid-senior engineer.' },
        { question: 'How do you approach code reviews — both giving and receiving feedback?', answer: 'I try to be specific and actionable in feedback and link to documentation where possible. I appreciate when reviewers explain their reasoning too.', score: 78, notes: 'Thoughtful, shows awareness of good review culture.' },
        { question: 'What is your experience with CI/CD pipelines and deployment practices?', answer: 'We use Jenkins at work. I have written Jenkinsfiles and understand the concepts of staging, production promotions, and rollbacks.', score: 60, notes: 'Surface-level — has used CI/CD as a consumer but has not designed a pipeline from scratch.' },
        { question: 'Tell me about a time you had to work under a tight deadline. How did you manage it?', answer: 'We had a major client demo with a two-day notice. I cut scope with my PM, focused only on the happy path, and we delivered successfully.', score: 72, notes: 'Good example but the scope of the challenge is relatively modest for a senior role.' },
        { question: 'How do you handle technical debt in a codebase you are responsible for?', answer: 'I flag it in PRs and bring it up in sprint planning. My team allocates one story point per sprint to debt work.', score: 70, notes: 'Reasonable approach but fairly informal — could be more structured.' },
    ],
    generatedAt: new Date().toISOString(),
}

// Rejected candidate summary for Priya
const PRIYA_SUMMARY = {
    overallScore: 38,
    recommendation: 'no',
    summary: 'Priya did not demonstrate sufficient technical depth for the Senior Software Engineer role. Her answers were largely theoretical and lacked specific examples from production systems. The role requires 5+ years of relevant distributed systems experience which she does not yet have.',
    strengths: [
        'Showed genuine enthusiasm and eagerness to learn throughout the interview.',
    ],
    concerns: [
        'Answers were primarily theoretical — unable to give concrete examples from production systems for most questions.',
        'No hands-on experience with distributed systems at scale; her background is primarily in frontend development.',
        'CI/CD and deployment knowledge was very limited — not comfortable with the tooling this role requires.',
    ],
    questionScores: [
        { question: 'Can you walk me through your experience with distributed systems and microservices?', answer: 'I have read about microservices and worked with a monolithic Node app. I understand the concepts but have not built distributed systems in production.', score: 25, notes: 'No production distributed systems experience — critical gap for this role.' },
        { question: 'Describe a complex technical problem you solved recently and how you approached it.', answer: 'I fixed a CSS layout issue that was breaking on mobile screens. I used Chrome DevTools to isolate it to a flexbox conflict.', score: 20, notes: 'Frontend debugging example demonstrates problem-solving but is not relevant to this backend-focused role.' },
        { question: 'How do you approach code reviews — both giving and receiving feedback?', answer: 'I try to be nice and constructive. I do not like when people are harsh in reviews.', score: 45, notes: 'Vague answer with no specific examples or methodology.' },
        { question: 'What is your experience with CI/CD pipelines and deployment practices?', answer: 'I have pushed to GitHub and we use some kind of CI but I am not sure what. Someone else manages deployments.', score: 15, notes: 'No meaningful CI/CD ownership or understanding.' },
        { question: 'Tell me about a time you had to work under a tight deadline. How did you manage it?', answer: 'I stayed late and worked hard to finish the feature. It was stressful but I got it done.', score: 42, notes: 'Non-specific answer with no discussion of prioritisation or communication strategy.' },
        { question: 'How do you handle technical debt in a codebase you are responsible for?', answer: 'I try to write clean code so there is not too much debt. I comment my code well.', score: 30, notes: 'No understanding of systematic debt management or stakeholder communication.' },
    ],
    generatedAt: new Date().toISOString(),
}

// Transcript for Aisha's completed screening
const AISHA_TRANSCRIPT = [
    { speaker: 'ai' as const, text: "Hi Aisha! I'm your AI interviewer from Resonance. We're here today to chat about the Senior Software Engineer position. This will take around 20 to 30 minutes. Ready to begin? Let's get started!", timestamp: 0 },
    { speaker: 'candidate' as const, text: "Hi! Yes, absolutely ready. Thanks for having me.", timestamp: 5 },
    { speaker: 'ai' as const, text: "Can you walk me through your experience with distributed systems and microservices?", timestamp: 12 },
    { speaker: 'candidate' as const, text: "I spent three years at Stripe building event-driven microservices handling millions of transactions per day. I designed the retry and idempotency layer for their payment processing pipeline.", timestamp: 18 },
    { speaker: 'ai' as const, text: "Describe a complex technical problem you solved recently and how you approached it.", timestamp: 95 },
    { speaker: 'candidate' as const, text: "We had a race condition in our distributed lock implementation that only surfaced under high load. I reproduced it in staging by load testing, identified the root cause in the lock expiry logic, and redesigned it using a lease-based approach.", timestamp: 102 },
    { speaker: 'ai' as const, text: "How do you approach code reviews — both giving and receiving feedback?", timestamp: 220 },
    { speaker: 'candidate' as const, text: "For giving: I focus on the why behind suggestions rather than just what to change. For receiving: I treat every comment as a learning opportunity and never take it personally.", timestamp: 228 },
    { speaker: 'ai' as const, text: "What is your experience with CI/CD pipelines and deployment practices?", timestamp: 310 },
    { speaker: 'candidate' as const, text: "I have built GitHub Actions pipelines for three teams. We used feature flags for gradual rollouts and canary deployments to limit blast radius. Rollbacks were automated based on error rate thresholds.", timestamp: 318 },
    { speaker: 'ai' as const, text: "Tell me about a time you had to work under a tight deadline. How did you manage it?", timestamp: 415 },
    { speaker: 'candidate' as const, text: "We had a critical bug during a product launch with three days to fix it. I immediately triaged to identify the minimal fix, communicated status to stakeholders daily, and we shipped a hotfix in 36 hours.", timestamp: 423 },
    { speaker: 'ai' as const, text: "How do you handle technical debt in a codebase you are responsible for?", timestamp: 510 },
    { speaker: 'candidate' as const, text: "I maintain a debt register and dedicate roughly 20% of each sprint to paying it down. I advocate for this with product managers by framing debt as a velocity tax.", timestamp: 518 },
    { speaker: 'ai' as const, text: "Thank you so much, Aisha. That wraps up our interview. You did great! Your responses will be reviewed and you'll hear back soon. Have a wonderful day!", timestamp: 600 },
    { speaker: 'candidate' as const, text: "Thank you! That was a great experience. Looking forward to hearing back.", timestamp: 608 },
]

// ─── Main seed function ───────────────────────────────────────────────────────

async function seed() {
    console.log('\n' + bold('🌱  Resonance — Database Seed'))
    console.log(dim('─'.repeat(52)) + '\n')

    // ── 1. Upsert recruiter user ─────────────────────────────────────────────
    console.log('1/5  Upserting recruiter user…')

    const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.clerkId, CLERK_USER_ID))
        .limit(1)

    let userId: string

    if (existingUser.length > 0) {
        userId = existingUser[0].id
        console.log(yellow(`     ↳ User already exists (${userId.slice(0, 8)}…) — skipping insert`))
    } else {
        const [newUser] = await db
            .insert(users)
            .values({
                clerkId: CLERK_USER_ID,
                email: 'recruiter@resonance-test.com',
                name: 'Test Recruiter',
                orgName: 'Resonance Test Co.',
                avatarUrl: null,
            })
            .returning()
        userId = newUser.id
        console.log(green(`     ✓ Created user (${userId.slice(0, 8)}…)`))
    }

    // ── 2. Create jobs ───────────────────────────────────────────────────────
    console.log('\n2/5  Creating jobs…')

    const createdJobs: { id: string; title: string }[] = []

    for (const jobDef of JOB_DEFINITIONS) {
        const [job] = await db
            .insert(jobs)
            .values({
                userId,
                title: jobDef.title,
                description: jobDef.description,
                department: jobDef.department,
                location: jobDef.location,
                screeningQuestions: jobDef.questions,
                status: 'active',
            })
            .returning()
        createdJobs.push({ id: job.id, title: job.title })
        console.log(green(`     ✓ ${job.title} (${job.id.slice(0, 8)}…)`))
    }

    const engJobId = createdJobs[0].id   // Senior Software Engineer
    const pmJobId = createdJobs[1].id   // Product Manager

    // ── 3. Create candidates ─────────────────────────────────────────────────
    console.log('\n3/5  Creating candidates…')

    const CANDIDATES = [
        // The LIVE TEST candidate — pending, interview link ready
        {
            jobId: engJobId,
            name: 'Sarah Chen',
            email: 'sarah.chen@example.com',
            phone: '+1 (555) 012-3456',
            linkedinUrl: 'https://linkedin.com/in/sarah-chen-test',
            notes: '5 years backend experience. Strong referral from the team.',
            status: 'pending' as const,
        },
        // Calling — interview currently in progress (simulated)
        {
            jobId: engJobId,
            name: 'Marcus Webb',
            email: 'marcus.webb@example.com',
            phone: '+1 (555) 023-4567',
            linkedinUrl: null,
            notes: 'Applied via company website.',
            status: 'calling' as const,
        },
        // Screened — completed with full summary + high score
        {
            jobId: engJobId,
            name: 'Aisha Okonkwo',
            email: 'aisha.okonkwo@example.com',
            phone: '+1 (555) 034-5678',
            linkedinUrl: 'https://linkedin.com/in/aisha-okonkwo-test',
            notes: 'Ex-Stripe. Strong portfolio.',
            status: 'screened' as const,
        },
        // Scheduled — completed with mid-range score, interview booked
        {
            jobId: pmJobId,
            name: 'James Thornton',
            email: 'james.thornton@example.com',
            phone: '+1 (555) 045-6789',
            linkedinUrl: null,
            notes: '4 years PM experience, B2B SaaS background.',
            status: 'scheduled' as const,
        },
        // Rejected — completed with low score
        {
            jobId: engJobId,
            name: 'Priya Mehta',
            email: 'priya.mehta@example.com',
            phone: '+1 (555) 056-7890',
            linkedinUrl: null,
            notes: 'Junior background — applied for senior role.',
            status: 'rejected' as const,
        },
    ]

    const candidateIds: Record<string, string> = {}

    for (const c of CANDIDATES) {
        const [candidate] = await db
            .insert(candidates)
            .values({ ...c, userId })
            .returning()
        candidateIds[c.name] = candidate.id
        console.log(green(`     ✓ ${c.name} — ${c.status} (${candidate.id.slice(0, 8)}…)`))
    }

    // ── 4. Create screenings ─────────────────────────────────────────────────
    console.log('\n4/5  Creating screening rows…')

    // Sarah — initiated (the LIVE TEST LINK)
    const [sarahScreening] = await db
        .insert(screenings)
        .values({
            candidateId: candidateIds['Sarah Chen'],
            jobId: engJobId,
            status: 'initiated',
            attemptNumber: 1,
        })
        .returning()
    console.log(green(`     ✓ Sarah Chen     → initiated  (${sarahScreening.id.slice(0, 8)}…)`))

    // Marcus — in_progress
    await db.insert(screenings).values({
        candidateId: candidateIds['Marcus Webb'],
        jobId: engJobId,
        status: 'in_progress',
        attemptNumber: 1,
    })
    console.log(green(`     ✓ Marcus Webb    → in_progress`))

    // Aisha — completed, full transcript + AI summary
    await db.insert(screenings).values({
        candidateId: candidateIds['Aisha Okonkwo'],
        jobId: engJobId,
        status: 'completed',
        attemptNumber: 1,
        callDurationSecs: 628,
        transcript: AISHA_TRANSCRIPT,
        score: AISHA_SUMMARY.overallScore,
        scoreBreakdown: AISHA_SUMMARY as any,  // full InterviewSummary stored in JSONB
    })
    console.log(green(`     ✓ Aisha Okonkwo  → completed  (score: ${AISHA_SUMMARY.overallScore})`))

    // James — completed, mid score, interview scheduled
    await db.insert(screenings).values({
        candidateId: candidateIds['James Thornton'],
        jobId: pmJobId,
        status: 'completed',
        attemptNumber: 1,
        callDurationSecs: 552,
        score: JAMES_SUMMARY.overallScore,
        scoreBreakdown: JAMES_SUMMARY as any,
        interviewScheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        scheduledMeetingUrl: 'https://meet.google.com/abc-defg-hij',
    })
    console.log(green(`     ✓ James Thornton → completed  (score: ${JAMES_SUMMARY.overallScore})`))

    // Priya — completed, low score → rejected
    await db.insert(screenings).values({
        candidateId: candidateIds['Priya Mehta'],
        jobId: engJobId,
        status: 'completed',
        attemptNumber: 1,
        callDurationSecs: 398,
        score: PRIYA_SUMMARY.overallScore,
        scoreBreakdown: PRIYA_SUMMARY as any,
    })
    console.log(green(`     ✓ Priya Mehta    → completed  (score: ${PRIYA_SUMMARY.overallScore})`))

    // ── 5. Print test URLs ───────────────────────────────────────────────────
    console.log('\n5/5  ' + bold('Seed complete! Here are your test URLs:\n'))

    console.log(bold('  🔗 LIVE INTERVIEW LINK (Sarah Chen — test the full flow):'))
    console.log(cyan(`     ${APP_URL}/interview/${sarahScreening.id}`))

    console.log('\n  📋 Dashboard pages:')
    console.log(dim(`     Candidates list   : ${APP_URL}/dashboard/candidates`))
    console.log(dim(`     Aisha detail page : ${APP_URL}/dashboard/candidates/${candidateIds['Aisha Okonkwo']}`))
    console.log(dim(`     James detail page : ${APP_URL}/dashboard/candidates/${candidateIds['James Thornton']}`))
    console.log(dim(`     Priya detail page : ${APP_URL}/dashboard/candidates/${candidateIds['Priya Mehta']}`))

    console.log('\n  📌 Candidate IDs (for direct navigation):')
    for (const [name, id] of Object.entries(candidateIds)) {
        console.log(dim(`     ${name.padEnd(18)}: ${id}`))
    }

    console.log('\n' + dim('─'.repeat(52)))
    console.log(bold('  Test flow:'))
    console.log(dim('  1. Visit the LIVE INTERVIEW LINK above (as Sarah Chen)'))
    console.log(dim('  2. Click "Start Interview" and complete the AI screening'))
    console.log(dim('  3. Visit /dashboard/candidates to see Sarah\'s score appear'))
    console.log(dim('  4. Click "View" → see the full AI summary + transcript'))
    console.log(dim('  5. Check Aisha\'s page for a pre-seeded "Strong Yes" example'))
    console.log('\n')
}

// ─── Reset function ───────────────────────────────────────────────────────────

async function reset() {
    console.log('\n' + bold('🗑️   Resonance — Seed Reset'))
    console.log(dim('─'.repeat(52)) + '\n')
    console.log('Deleting all rows seeded by this script…')

    // CASCADE on delete handles screenings + candidates when user is deleted
    const deleted = await db
        .delete(users)
        .where(eq(users.clerkId, CLERK_USER_ID))
        .returning()

    if (deleted.length > 0) {
        console.log(green(`✓ Deleted recruiter user and all related data (cascaded)`))
    } else {
        console.log(yellow('⚠  No user found with that Clerk ID — nothing to delete'))
    }
    console.log()
}

// ─── Entry point ─────────────────────────────────────────────────────────────

const command = process.argv[2]

if (command === 'reset') {
    reset()
        .then(() => process.exit(0))
        .catch(err => { console.error('Reset failed:', err); process.exit(1) })
} else {
    seed()
        .then(() => process.exit(0))
        .catch(err => { console.error('Seed failed:', err); process.exit(1) })
}