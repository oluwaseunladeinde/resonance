'use client'

/**
 * components/interview/session/chat-panel.tsx
 * ---------------------------------------------------------------------------
 * Right-side chat panel — shows real-time transcript of the conversation.
 * AI messages appear as purple left-aligned bubbles.
 * Candidate messages appear as grey right-aligned bubbles.
 * Auto-scrolls to the bottom as new messages arrive.
 * Partial (in-progress) messages show a blinking cursor.
 */

import { useEffect, useRef } from 'react'
import { ResonanceLogo } from '@/components/icons/logo'
import { MessageSquare } from 'lucide-react'
import type { ChatMessage, AgentStatus } from './use-interview-agent'

interface ChatPanelProps {
    messages: ChatMessage[]
    candidateName: string
    status: AgentStatus
    currentQuestion: number
    totalQuestions: number
}

function formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
}

export function ChatPanel({
    messages,
    candidateName,
    status,
    currentQuestion,
    totalQuestions,
}: ChatPanelProps) {
    const bottomRef = useRef<HTMLDivElement>(null)

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const progressPct = totalQuestions > 0
        ? Math.round((Math.min(currentQuestion, totalQuestions) / totalQuestions) * 100)
        : 0

    return (
        <div
            className="flex flex-col h-full bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}
        >
            {/* ── Header ──────────────────────────────────────────────────────── */}
            <div className="flex items-center justify-between px-4 py-3
        border-b border-[#F3F4F6] bg-[#F9FAFB] shrink-0">
                <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#6C47FF]" />
                    <span className="text-sm font-semibold text-[#111827]">Live Transcript</span>
                </div>
                <div className="flex items-center gap-2">
                    <div
                        className="w-2 h-2 rounded-full"
                        style={{
                            background: status === 'ended' ? '#9CA3AF' : '#10B981',
                            animation: status !== 'ended' ? 'pulse 2s infinite' : 'none',
                        }}
                    />
                    <span className="text-[11px] font-mono text-[#9CA3AF]">
                        {status === 'ended' ? 'Ended' : 'Live'}
                    </span>
                </div>
            </div>

            {/* ── Progress bar ─────────────────────────────────────────────────── */}
            {totalQuestions > 0 && (
                <div className="px-4 py-2.5 border-b border-[#F3F4F6] shrink-0">
                    <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] text-[#9CA3AF] font-medium">
                            Progress
                        </span>
                        <span className="text-[11px] font-mono text-[#6C47FF] font-semibold">
                            {progressPct}%
                        </span>
                    </div>
                    <div className="h-1.5 bg-[#F3F4F6] rounded-full overflow-hidden">
                        <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                                width: `${progressPct}%`,
                                background: 'linear-gradient(90deg, #7C3AED, #4F46E5)',
                            }}
                        />
                    </div>
                    <p className="text-[10px] text-[#9CA3AF] mt-1">
                        Question {Math.min(currentQuestion, totalQuestions)} of {totalQuestions}
                    </p>
                </div>
            )}

            {/* ── Messages ──────────────────────────────────────────────────────── */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0">

                {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center py-12">
                        <div className="w-12 h-12 rounded-full bg-[#EEF0FF] flex items-center justify-center mb-3">
                            <MessageSquare className="w-6 h-6 text-[#6C47FF]" />
                        </div>
                        <p className="text-sm font-semibold text-[#374151] mb-1">Transcript will appear here</p>
                        <p className="text-xs text-[#9CA3AF]">The conversation will be transcribed in real time</p>
                    </div>
                ) : (
                    messages.map(msg => (
                        <div
                            key={msg.id}
                            className={`flex flex-col gap-1 ${msg.speaker === 'candidate' ? 'items-end' : 'items-start'}`}
                        >
                            {/* Speaker label */}
                            <div className="flex items-center gap-1.5 px-1">
                                {msg.speaker === 'ai' && (
                                    <div className="w-4 h-4 rounded-full overflow-hidden shrink-0">
                                        <ResonanceLogo className="w-4 h-4" />
                                    </div>
                                )}
                                <span className="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wide">
                                    {msg.speaker === 'ai' ? 'Alicia' : candidateName}
                                </span>
                                <span className="text-[10px] text-[#D1D5DB]">
                                    {formatTime(msg.timestamp)}
                                </span>
                            </div>

                            {/* Bubble */}
                            <div
                                className="max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed"
                                style={
                                    msg.speaker === 'ai'
                                        ? {
                                            background: '#EEF0FF',
                                            color: '#1e1b4b',
                                            borderRadius: '4px 16px 16px 16px',
                                        }
                                        : {
                                            background: '#F3F4F6',
                                            color: '#111827',
                                            borderRadius: '16px 4px 16px 16px',
                                        }
                                }
                            >
                                {msg.text}
                                {msg.partial && (
                                    <span
                                        className="inline-block w-0.5 h-3.5 ml-1 align-middle bg-current rounded-full"
                                        style={{ animation: 'blink 1s step-end infinite' }}
                                    />
                                )}
                            </div>
                        </div>
                    ))
                )}

                <div ref={bottomRef} />
            </div>

            {/* ── Status footer ──────────────────────────────────────────────────── */}
            <div className="px-4 py-2.5 border-t border-[#F3F4F6] bg-[#F9FAFB] shrink-0">
                <div className="flex items-center gap-2">
                    {status === 'listening' && (
                        <>
                            <div className="flex gap-0.5">
                                {[0, 1, 2].map(i => (
                                    <div key={i} className="w-1 rounded-full bg-[#6C47FF]"
                                        style={{
                                            height: '12px',
                                            animation: `statusBar 1.2s ease-in-out infinite`,
                                            animationDelay: `${i * 0.2}s`,
                                        }} />
                                ))}
                            </div>
                            <span className="text-[11px] text-[#6C47FF] font-medium">Listening to you…</span>
                        </>
                    )}
                    {status === 'speaking' && (
                        <span className="text-[11px] text-[#10B981] font-medium">● Alicia is speaking…</span>
                    )}
                    {status === 'thinking' && (
                        <span className="text-[11px] text-[#F59E0B] font-medium">◎ Processing…</span>
                    )}
                    {(status === 'idle' || status === 'loading-questions' || status === 'requesting-permissions') && (
                        <span className="text-[11px] text-[#9CA3AF]">Preparing…</span>
                    )}
                    {status === 'ended' && (
                        <span className="text-[11px] text-[#9CA3AF]">Interview complete</span>
                    )}
                </div>
            </div>

            <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        @keyframes statusBar {
          0%, 100% { transform: scaleY(0.4); }
          50%       { transform: scaleY(1); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.5; }
        }
      `}</style>
        </div>
    )
}