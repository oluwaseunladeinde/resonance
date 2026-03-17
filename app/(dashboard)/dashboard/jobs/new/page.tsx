'use client'

/**
 * app/(dashboard)/jobs/new/page.tsx
 * ---------------------------------------------------------------------------
 * Create a new job posting with a screening question builder.
 * Client component — rich form interactions (add/remove questions, drag sort).
 * DB write will be wired to a Server Action in the next phase.
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
    ArrowLeft, Plus, Trash2, GripVertical,
    Briefcase, MapPin, FileText, HelpCircle,
    ChevronDown, Loader2,
} from 'lucide-react'

type Question = {
    id: string
    text: string
    rubric: string
    weight: 1 | 2 | 3 | 4 | 5
}

const WEIGHT_LABELS: Record<number, string> = {
    1: 'Low',
    2: 'Below average',
    3: 'Average',
    4: 'Important',
    5: 'Critical',
}

const STARTER_QUESTIONS: Omit<Question, 'id'>[] = [
    { text: 'Can you walk me through your most relevant experience for this role?', rubric: 'Clear articulation of direct experience and relevance to role.', weight: 4 },
    { text: 'Why are you interested in this position and our company?', rubric: 'Shows genuine motivation and research about the company.', weight: 3 },
    { text: 'Describe a challenging project you worked on and how you overcame obstacles.', rubric: 'Demonstrates problem-solving, resilience, and ownership.', weight: 4 },
]

function uid() { return Math.random().toString(36).slice(2, 9) }

export default function NewJobPage() {
    const router = useRouter()

    const [title, setTitle] = useState('')
    const [department, setDepartment] = useState('')
    const [location, setLocation] = useState('')
    const [description, setDescription] = useState('')
    const [questions, setQuestions] = useState<Question[]>(
        STARTER_QUESTIONS.map(q => ({ ...q, id: uid() }))
    )
    const [saving, setSaving] = useState(false)
    const [errors, setErrors] = useState<Record<string, string>>({})

    function addQuestion() {
        setQuestions(prev => [...prev, { id: uid(), text: '', rubric: '', weight: 3 }])
    }

    function removeQuestion(id: string) {
        setQuestions(prev => prev.filter(q => q.id !== id))
    }

    function updateQuestion(id: string, field: keyof Question, value: string | number) {
        setQuestions(prev => prev.map(q => q.id === id ? { ...q, [field]: value } : q))
    }

    function validate(): boolean {
        const e: Record<string, string> = {}
        if (!title.trim()) e.title = 'Job title is required.'
        if (questions.length === 0) e.questions = 'Add at least one screening question.'
        questions.forEach((q, i) => {
            if (!q.text.trim()) e[`q-${q.id}`] = `Question ${i + 1} text is required.`
        })
        setErrors(e)
        return Object.keys(e).length === 0
    }

    async function handleSave() {
        if (!validate()) return
        setSaving(true)
        // TODO: wire to Server Action → db.insert(jobs)
        await new Promise(r => setTimeout(r, 1200))
        setSaving(false)
        router.push('/dashboard/jobs')
    }

    return (
        <div className="flex flex-col gap-6 p-6 md:p-8 max-w-3xl w-full mx-auto">

            {/* Back + title */}
            <div className="flex items-center gap-3">
                <Link href="/dashboard/jobs"
                    className="w-9 h-9 rounded-xl border border-[#E5E7EB] bg-white flex items-center
            justify-center text-[#6B7280] hover:text-[#111827] hover:border-[#6C47FF]
            transition-all shrink-0"
                    style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <ArrowLeft className="w-4 h-4" />
                </Link>
                <div>
                    <h1 className="text-2xl font-extrabold text-[#111827]">Create New Job</h1>
                    <p className="text-sm text-[#6B7280] mt-0.5">
                        Fill in the job details and set up your AI screening questions.
                    </p>
                </div>
            </div>

            {/* ── Job Details card ──────────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                <div className="flex items-center gap-2 mb-5">
                    <div className="w-8 h-8 rounded-lg bg-[#EEF0FF] flex items-center justify-center">
                        <Briefcase className="w-4 h-4 text-[#6C47FF]" />
                    </div>
                    <h2 className="font-bold text-[#111827]">Job Details</h2>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                    {/* Title */}
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-semibold text-[#374151] mb-1.5">
                            Job Title <span className="text-red-500">*</span>
                        </label>
                        <input type="text" value={title} onChange={e => setTitle(e.target.value)}
                            placeholder="e.g. Senior Software Engineer"
                            className={`w-full px-4 py-3 text-sm rounded-xl border bg-[#F9FAFB]
                focus:outline-none focus:ring-2 focus:ring-[#6C47FF]/20 focus:border-[#6C47FF]
                focus:bg-white transition-all placeholder:text-[#9CA3AF]
                ${errors.title ? 'border-red-400 bg-red-50' : 'border-[#E5E7EB]'}`}
                        />
                        {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
                    </div>

                    {/* Department */}
                    <div>
                        <label className="block text-sm font-semibold text-[#374151] mb-1.5">
                            Department
                        </label>
                        <div className="relative">
                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                            <input type="text" value={department} onChange={e => setDepartment(e.target.value)}
                                placeholder="e.g. Engineering"
                                className="w-full pl-9 pr-4 py-3 text-sm rounded-xl border border-[#E5E7EB]
                  bg-[#F9FAFB] focus:outline-none focus:ring-2 focus:ring-[#6C47FF]/20
                  focus:border-[#6C47FF] focus:bg-white transition-all placeholder:text-[#9CA3AF]"
                            />
                        </div>
                    </div>

                    {/* Location */}
                    <div>
                        <label className="block text-sm font-semibold text-[#374151] mb-1.5">
                            Location
                        </label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                            <input type="text" value={location} onChange={e => setLocation(e.target.value)}
                                placeholder="e.g. Remote or New York, NY"
                                className="w-full pl-9 pr-4 py-3 text-sm rounded-xl border border-[#E5E7EB]
                  bg-[#F9FAFB] focus:outline-none focus:ring-2 focus:ring-[#6C47FF]/20
                  focus:border-[#6C47FF] focus:bg-white transition-all placeholder:text-[#9CA3AF]"
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-semibold text-[#374151] mb-1.5">
                            <span className="flex items-center gap-1.5">
                                <FileText className="w-3.5 h-3.5" />
                                Job Description
                            </span>
                        </label>
                        <textarea value={description} onChange={e => setDescription(e.target.value)}
                            rows={4}
                            placeholder="Describe the role, responsibilities, and what you're looking for…"
                            className="w-full px-4 py-3 text-sm rounded-xl border border-[#E5E7EB]
                bg-[#F9FAFB] focus:outline-none focus:ring-2 focus:ring-[#6C47FF]/20
                focus:border-[#6C47FF] focus:bg-white transition-all resize-none
                placeholder:text-[#9CA3AF]"
                        />
                        <p className="text-[11px] text-[#9CA3AF] mt-1">
                            The AI interviewer will use this to tailor questions to the role.
                        </p>
                    </div>
                </div>
            </div>

            {/* ── Screening Questions card ───────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-[#EEF0FF] flex items-center justify-center">
                            <HelpCircle className="w-4 h-4 text-[#6C47FF]" />
                        </div>
                        <div>
                            <h2 className="font-bold text-[#111827]">Screening Questions</h2>
                            <p className="text-[11px] text-[#9CA3AF] mt-0.5">
                                The AI interviewer asks these questions in order.
                            </p>
                        </div>
                    </div>
                    <span className="text-xs font-mono text-[#9CA3AF] bg-[#F3F4F6]
            px-2 py-1 rounded-lg">
                        {questions.length} / 8
                    </span>
                </div>

                {errors.questions && (
                    <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl
            text-sm text-red-600">
                        {errors.questions}
                    </div>
                )}

                <div className="flex flex-col gap-4">
                    {questions.map((q, idx) => (
                        <div key={q.id}
                            className={`rounded-xl border p-4 bg-[#F9FAFB] transition-colors
                ${errors[`q-${q.id}`] ? 'border-red-300' : 'border-[#E5E7EB]'}`}
                        >
                            {/* Question header */}
                            <div className="flex items-center gap-3 mb-3">
                                <div className="text-[#9CA3AF] cursor-grab active:cursor-grabbing">
                                    <GripVertical className="w-4 h-4" />
                                </div>
                                <span className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wide">
                                    Q{idx + 1}
                                </span>
                                <div className="flex-1" />

                                {/* Weight selector */}
                                <div className="relative">
                                    <select
                                        value={q.weight}
                                        onChange={e => updateQuestion(q.id, 'weight', Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                                        className="appearance-none text-[11px] font-semibold
                      pl-2.5 pr-6 py-1 rounded-lg border border-[#E5E7EB] bg-white
                      text-[#6C47FF] cursor-pointer focus:outline-none focus:ring-1
                      focus:ring-[#6C47FF]/30"
                                    >
                                        {([1, 2, 3, 4, 5] as const).map(w => (
                                            <option key={w} value={w}>Weight: {WEIGHT_LABELS[w]}</option>
                                        ))}
                                    </select>
                                    <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2
                    w-3 h-3 text-[#6C47FF] pointer-events-none" />
                                </div>

                                {/* Remove */}
                                <button onClick={() => removeQuestion(q.id)}
                                    className="w-7 h-7 rounded-lg flex items-center justify-center
                    text-[#9CA3AF] hover:text-red-500 hover:bg-red-50 transition-all">
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>

                            {/* Question text */}
                            <textarea
                                value={q.text}
                                onChange={e => updateQuestion(q.id, 'text', e.target.value)}
                                rows={2}
                                placeholder="Enter the interview question…"
                                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E5E7EB]
                  bg-white focus:outline-none focus:ring-2 focus:ring-[#6C47FF]/20
                  focus:border-[#6C47FF] transition-all resize-none
                  placeholder:text-[#9CA3AF] mb-3"
                            />
                            {errors[`q-${q.id}`] && (
                                <p className="text-xs text-red-500 mb-3">{errors[`q-${q.id}`]}</p>
                            )}

                            {/* Rubric */}
                            <div>
                                <label className="text-[11px] font-semibold text-[#9CA3AF]
                  uppercase tracking-wide block mb-1.5">
                                    Scoring Rubric (what a good answer looks like)
                                </label>
                                <input
                                    type="text"
                                    value={q.rubric}
                                    onChange={e => updateQuestion(q.id, 'rubric', e.target.value)}
                                    placeholder="Describe what a strong answer to this question looks like…"
                                    className="w-full px-3.5 py-2 text-xs rounded-lg border border-[#E5E7EB]
                    bg-white focus:outline-none focus:ring-1 focus:ring-[#6C47FF]/20
                    focus:border-[#6C47FF] transition-all placeholder:text-[#9CA3AF]"
                                />
                            </div>
                        </div>
                    ))}

                    {/* Add question */}
                    {questions.length < 8 && (
                        <button onClick={addQuestion}
                            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl
                border-2 border-dashed border-[#E5E7EB] text-sm font-medium text-[#9CA3AF]
                hover:border-[#6C47FF] hover:text-[#6C47FF] hover:bg-[#EEF0FF]/50
                transition-all duration-200">
                            <Plus className="w-4 h-4" />
                            Add question ({questions.length}/8)
                        </button>
                    )}
                </div>
            </div>

            {/* ── Actions ───────────────────────────────────────────────────── */}
            <div className="flex items-center justify-between gap-4 pb-4">
                <Link href="/dashboard/jobs"
                    className="text-sm font-medium text-[#6B7280] hover:text-[#111827]
            px-5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white
            hover:border-[#374151] transition-all">
                    Cancel
                </Link>
                <button onClick={handleSave} disabled={saving}
                    className="flex items-center gap-2 text-sm font-semibold text-white
            px-6 py-2.5 rounded-xl hover:opacity-90 transition-all
            disabled:opacity-60 disabled:cursor-not-allowed"
                    style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}>
                    {saving
                        ? <><Loader2 className="w-4 h-4 animate-spin" />Saving…</>
                        : 'Create Job'}
                </button>
            </div>
        </div>
    )
}