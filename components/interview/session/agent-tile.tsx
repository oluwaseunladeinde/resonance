'use client'

/**
 * components/interview/session/agent-tile.tsx
 * ---------------------------------------------------------------------------
 * The large AI agent "video" tile — left side of the Google Meet-style layout.
 * Shows the Resonance logo, animated waveform (driven by real AnalyserNode
 * frequency data), and a status label that changes with agent status.
 */

import { ResonanceLogo } from '@/components/icons/logo'
import type { AgentStatus } from './use-interview-agent'

// Pre-computed bar profiles — sine curve shapes the waveform naturally
const BAR_COUNT = 32
const BAR_PROFILES = Array.from({ length: BAR_COUNT }, (_, i) => ({
    sinPhase: (i / BAR_COUNT) * Math.PI * 2,
    baseHeight: 4 + Math.sin((i / BAR_COUNT) * Math.PI) * 12,
}))

interface AgentTileProps {
    status: AgentStatus
    waveformLevel: number   // 0–1 from AnalyserNode
    questionNum: number
    totalQ: number
}

const STATUS_LABELS: Record<AgentStatus, string> = {
    idle: 'Waiting…',
    'requesting-permissions': 'Requesting access…',
    'loading-questions': 'Preparing interview…',
    speaking: 'Speaking…',
    listening: 'Listening…',
    thinking: 'Processing…',
    ended: 'Interview complete',
}

const STATUS_COLORS: Record<AgentStatus, string> = {
    idle: '#9CA3AF',
    'requesting-permissions': '#F59E0B',
    'loading-questions': '#6C47FF',
    speaking: '#10B981',
    listening: '#6C47FF',
    thinking: '#F59E0B',
    ended: '#9CA3AF',
}

export function AgentTile({ status, waveformLevel, questionNum, totalQ }: AgentTileProps) {
    const isSpeaking = status === 'speaking'
    const isListening = status === 'listening'
    const isActive = isSpeaking || isListening
    const dotColor = STATUS_COLORS[status]
    const label = STATUS_LABELS[status]

    return (
        <div
            className="relative flex flex-col items-center justify-center
        rounded-2xl overflow-hidden select-none"
            style={{
                background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #1e1b4b 100%)',
                minHeight: '420px',
                boxShadow: isActive
                    ? '0 0 0 2px #6C47FF, 0 8px 32px rgba(108,71,255,0.4)'
                    : '0 4px 24px rgba(0,0,0,0.3)',
                transition: 'box-shadow 0.3s',
            }}
        >
            {/* Subtle grid overlay */}
            <div className="absolute inset-0 opacity-10" style={{
                backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
                backgroundSize: '32px 32px',
            }} />

            {/* Progress pill — top left */}
            {totalQ > 0 && (
                <div className="absolute top-4 left-4 flex items-center gap-2
          bg-black/40 backdrop-blur-sm border border-white/10
          px-3 py-1.5 rounded-full">
                    <span className="text-[11px] font-mono text-white/70">
                        Question {Math.min(questionNum, totalQ)} of {totalQ}
                    </span>
                </div>
            )}

            {/* Status dot — top right */}
            <div className="absolute top-4 right-4 flex items-center gap-2
        bg-black/40 backdrop-blur-sm border border-white/10
        px-3 py-1.5 rounded-full">
                <div
                    className="w-2 h-2 rounded-full"
                    style={{
                        background: dotColor,
                        animation: isActive ? 'pulse 1.5s ease-in-out infinite' : 'none',
                    }}
                />
                <span className="text-[11px] font-mono text-white/80">{label}</span>
            </div>

            {/* Logo */}
            <div
                className="relative mb-6 z-10"
                style={{
                    filter: isActive ? `drop-shadow(0 0 20px ${dotColor}80)` : 'none',
                    transition: 'filter 0.3s',
                }}
            >
                <div
                    className="w-24 h-24 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)' }}
                >
                    <ResonanceLogo className="w-14 h-14" />
                </div>

                {/* Pulsing ring when speaking */}
                {isSpeaking && (
                    <>
                        <div className="absolute inset-0 rounded-full animate-ping opacity-20"
                            style={{ background: '#6C47FF', animationDuration: '1.5s' }} />
                        <div className="absolute -inset-3 rounded-full animate-ping opacity-10"
                            style={{ background: '#6C47FF', animationDuration: '2s', animationDelay: '0.5s' }} />
                    </>
                )}
            </div>

            {/* Name */}
            <p className="text-white font-semibold text-base mb-2 z-10">
                Alicia · Resonance AI
            </p>

            {/* Waveform — driven by real audio analyser */}
            <div className="flex items-end justify-center gap-0.5 h-14 z-10">
                {BAR_PROFILES.map((bar, i) => {
                    // Combine: base sine shape + real audio level + per-bar variation
                    const audioContrib = isSpeaking
                        ? waveformLevel * 40 * (0.5 + 0.5 * Math.sin(bar.sinPhase + Date.now() / 400))
                        : isListening
                            ? 6 + Math.abs(Math.sin(i * 0.7)) * 4
                            : 0
                    const height = Math.max(3, bar.baseHeight * (isSpeaking ? 0.4 : 0.15) + audioContrib)

                    return (
                        <div
                            key={i}
                            className="rounded-full transition-all"
                            style={{
                                width: '3px',
                                height: `${Math.min(height, 52)}px`,
                                background: isSpeaking
                                    ? `hsl(${260 + i * 2}, 80%, ${60 + waveformLevel * 20}%)`
                                    : isListening
                                        ? 'rgba(255,255,255,0.3)'
                                        : 'rgba(255,255,255,0.15)',
                                transition: 'height 0.08s ease, background 0.3s',
                            }}
                        />
                    )
                })}
            </div>

            <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.6; transform: scale(1.2); }
        }
      `}</style>
        </div>
    )
}