'use client'

import { useState, useEffect } from 'react'
import { Mic, MicOff, Clock, CheckCircle2, User } from 'lucide-react'

const transcript = [
    { speaker: 'AI', text: "Hi Sarah! I'm calling from TechCorp about your Senior Engineer application. Is now a good time?" },
    { speaker: 'Sarah', text: "Yes, absolutely! I've been looking forward to this." },
    { speaker: 'AI', text: "Great! Can you walk me through your experience with distributed systems?" },
    { speaker: 'Sarah', text: "Sure — I've spent 4 years building microservices at scale, handling millions of requests daily..." },
    { speaker: 'AI', text: "Impressive. What's your approach to handling service failures?" },
]

// Module-level — never called during render
const WAVE_BARS = Array.from({ length: 28 }, (_, i) => ({
    height: 8 + Math.sin(i * 0.8) * 10 + Math.random() * 4,
    opacity: 0.4 + Math.random() * 0.6,
    duration: 1 + Math.random() * 0.5,
}))

export default function HeroVisual() {
    const [visibleLines, setVisibleLines] = useState(0)
    const [callTime, setCallTime] = useState(0)
    const [muted, setMuted] = useState(false)

    useEffect(() => {
        const t = setInterval(() => setVisibleLines(v => v < transcript.length ? v + 1 : v), 1800)
        return () => clearInterval(t)
    }, [])

    useEffect(() => {
        const t = setInterval(() => setCallTime(s => s + 1), 1000)
        return () => clearInterval(t)
    }, [])

    const fmt = (s: number) =>
        `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

    return (
        <div className="relative w-full max-w-md mx-auto" style={{ animation: 'float 6s ease-in-out infinite' }}>
            <div className="absolute inset-0 rounded-2xl blur-3xl scale-110 opacity-20"
                style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }} />

            {/* Card */}
            <div className="relative rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden"
                style={{ boxShadow: '0 8px 32px rgba(108,71,255,0.15), 0 2px 8px rgba(0,0,0,0.08)' }}>

                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3F4F6]">
                    <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 rounded-full flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #EEF0FF, #E0E7FF)' }}>
                            <User className="w-5 h-5 text-[#6C47FF]" />
                            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white" />
                        </div>
                        <div>
                            <p className="text-[#111827] text-sm font-semibold">Sarah Chen</p>
                            <p className="text-[#9CA3AF] text-xs">Senior Engineer · Applicant</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB]">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-[#374151] text-xs font-mono">{fmt(callTime)}</span>
                    </div>
                </div>

                {/* Waveform */}
                <div className="flex items-center justify-center gap-1 py-4 px-6"
                    style={{ background: 'linear-gradient(180deg, #F9FAFB, #FFFFFF)' }}>
                    {WAVE_BARS.map((bar, i) => (
                        <div key={i} className="w-1 rounded-full"
                            style={{
                                height: `${bar.height}px`,
                                opacity: bar.opacity,
                                background: 'linear-gradient(180deg, #7C3AED, #4F46E5)',
                                animation: `wave ${bar.duration}s ease-in-out infinite`,
                                animationDelay: `${i * 0.06}s`,
                            }}
                        />
                    ))}
                </div>

                {/* Transcript */}
                <div className="px-5 py-4 space-y-3 max-h-52 overflow-hidden bg-white">
                    {transcript.slice(0, visibleLines).map((line, i) => (
                        <div key={i} className={`flex gap-2 ${line.speaker === 'AI' ? '' : 'flex-row-reverse'}`}>
                            <div className={`max-w-[80%] rounded-xl px-3 py-2 text-xs leading-relaxed ${line.speaker === 'AI'
                                    ? 'bg-[#EEF0FF] text-[#374151]'
                                    : 'bg-[#F3F4F6] text-[#374151] text-right'
                                }`}>
                                <span className={`block text-[10px] font-semibold mb-1 ${line.speaker === 'AI' ? 'text-[#6C47FF]' : 'text-[#9CA3AF]'
                                    }`}>
                                    {line.speaker === 'AI' ? '🤖 Resonance AI' : '👤 Sarah'}
                                </span>
                                {line.text}
                            </div>
                        </div>
                    ))}
                    {visibleLines < transcript.length && (
                        <div className="flex gap-1 px-2">
                            {[0, 150, 300].map(delay => (
                                <div key={delay} className="w-1.5 h-1.5 rounded-full bg-[#6C47FF] animate-bounce"
                                    style={{ animationDelay: `${delay}ms` }} />
                            ))}
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className="flex items-center justify-between px-5 py-4 border-t border-[#F3F4F6] bg-[#F9FAFB]">
                    <div className="flex items-center gap-2">
                        <button onClick={() => setMuted(!muted)}
                            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 border ${muted
                                    ? 'bg-red-50 border-red-200'
                                    : 'bg-white border-[#E5E7EB] hover:bg-[#EEF0FF] hover:border-[#C7D2FE]'
                                }`}>
                            {muted
                                ? <MicOff className="w-4 h-4 text-red-500" />
                                : <Mic className="w-4 h-4 text-[#6C47FF]" />
                            }
                        </button>
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E5E7EB]">
                            <Clock className="w-3 h-3 text-[#6C47FF]" />
                            <span className="text-[#374151] text-xs font-medium">Recording</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-700 text-xs font-medium">Scoring live</span>
                    </div>
                </div>
            </div>

            {/* Badge */}
            <div className="absolute -bottom-4 -right-4 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg"
                style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}>
                Interview auto-scheduled ✓
            </div>

            <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
        @keyframes wave {
          0%, 100% { transform: scaleY(0.3); }
          50% { transform: scaleY(1); }
        }
      `}</style>
        </div>
    )
}