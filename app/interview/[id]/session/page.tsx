'use client'

/**
 * app/interview/[id]/session/page.tsx
 * ---------------------------------------------------------------------------
 * Full Google Meet-style AI interview session.
 *
 * Layout (active state):
 *   ┌─────────────────────────────────────────────────────────────┐
 *   │  TOP BAR — logo · job title · timer · hide/end buttons      │
 *   ├──────────────────────────────────────┬──────────────────────┤
 *   │  LEFT: AI agent tile (dark, ~60%)    │  RIGHT: Chat panel   │
 *   │    - Resonance logo + waveform       │  - Live transcript   │
 *   │    - Status label                    │  - Progress bar      │
 *   │  [webcam overlay — bottom left]      │                      │
 *   ├──────────────────────────────────────┴──────────────────────┤
 *   │  CONTROL BAR — mic · camera · end call · hide chat          │
 *   └─────────────────────────────────────────────────────────────┘
 *
 * Pre-session states:
 *   - Permissions prompt (requesting-permissions)
 *   - Loading screen (loading-questions)
 *
 * Post-session: renders <SessionEnded />
 */

import { use, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Loader2, Wifi, Mic, Volume2, Zap } from 'lucide-react'

import { ResonanceLogo } from '@/components/icons/logo'
import { AgentTile } from '@/components/interview/session/agent-tile'
import { UserTile } from '@/components/interview/session/user-tile'
import { ChatPanel } from '@/components/interview/session/chat-panel'
import { ControlBar } from '@/components/interview/session/control-bar'
import { SessionEnded } from '@/components/interview/session/session-ended'
import { useInterviewAgent } from '@/components/interview/session/use-interview-agent'

// ─── Pre-computed waveform bars (module-level — no Math.random in render) ────
const LOADING_BARS = Array.from({ length: 20 }, (_, i) => ({
    delay: i * 0.07,
    duration: 0.7 + Math.sin(i * 0.5) * 0.3,
}))

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function InterviewSessionPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = use(params)
    const searchParams = useSearchParams()

    const name = searchParams.get('name') ?? 'Candidate'
    const jobTitle = searchParams.get('jobTitle') ?? 'Interview Session'
    const description = searchParams.get('description') ?? null

    const [isChatHidden, setIsChatHidden] = useState(false)

    const agent = useInterviewAgent({
        candidateName: name,
        jobTitle,
        jobDescription: description,
    })

    // ── ENDED ──────────────────────────────────────────────────────────────────
    if (agent.status === 'ended') {
        return (
            <SessionEnded
                candidateName={name}
                jobTitle={jobTitle}
                callSeconds={agent.callSeconds}
                messageCount={agent.messages.length}
            />
        )
    }

    // ── PRE-SESSION: permission request & loading ──────────────────────────────
    const isPreSession =
        agent.status === 'idle' ||
        agent.status === 'requesting-permissions' ||
        agent.status === 'loading-questions'

    if (isPreSession) {
        return (
            <div
                className="min-h-screen flex flex-col items-center justify-center px-4 py-12"
                style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 60%, #1e1b4b 100%)' }}
            >
                <div
                    className="bg-white/10 backdrop-blur-xl border border-white/20
            rounded-2xl p-10 max-w-md w-full text-center"
                    style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.4)' }}
                >
                    {/* Logo */}
                    <div className="relative mx-auto w-fit mb-6">
                        <div
                            className="w-20 h-20 rounded-full flex items-center justify-center"
                            style={{ background: 'rgba(255,255,255,0.12)' }}
                        >
                            <ResonanceLogo className="w-12 h-12" />
                        </div>
                        {agent.status !== 'idle' && (
                            <div className="absolute inset-0 rounded-full animate-ping opacity-20 bg-white" />
                        )}
                    </div>

                    {/* State-dependent copy */}
                    {agent.status === 'idle' && (
                        <>
                            <h2 className="text-2xl font-extrabold text-white mb-2">
                                Ready to begin?
                            </h2>
                            <p className="text-white/60 text-sm mb-8">
                                Hi <span className="text-white font-semibold">{name}</span>, your
                                AI-powered interview for <span className="text-white font-semibold">{jobTitle}</span> is
                                ready. We'll request camera and microphone access, then Alicia your AI
                                interviewer will start the session.
                            </p>

                            {agent.permError && (
                                <div className="mb-6 px-4 py-3 rounded-xl bg-red-500/20 border border-red-400/30 text-red-200 text-sm">
                                    {agent.permError}
                                </div>
                            )}

                            <button
                                onClick={agent.startInterview}
                                className="w-full flex items-center justify-center gap-2 py-4 rounded-xl
                  font-bold text-base text-white transition-all duration-200 hover:opacity-90
                  hover:scale-[1.02]"
                                style={{
                                    background: 'linear-gradient(135deg, #7C3AED, #4F46E5)',
                                    boxShadow: '0 4px 20px rgba(108,71,255,0.5)'
                                }}
                            >
                                <Zap className="w-5 h-5 fill-white" />
                                Start Interview
                            </button>

                            <p className="text-white/40 text-xs mt-4">
                                Your camera and microphone will be activated
                            </p>
                        </>
                    )}

                    {agent.status === 'requesting-permissions' && (
                        <>
                            <h2 className="text-xl font-bold text-white mb-2">
                                Requesting access…
                            </h2>
                            <p className="text-white/60 text-sm mb-6">
                                Please allow camera and microphone access when prompted by your browser.
                            </p>
                            <div className="flex flex-col gap-3 max-w-xs mx-auto">
                                {[
                                    { icon: Mic, label: 'Microphone access' },
                                    { icon: Volume2, label: 'Camera access' },
                                    { icon: Wifi, label: 'Secure connection' },
                                ].map(({ icon: Icon, label }, i) => (
                                    <div key={i} className="flex items-center gap-3 bg-white/10 rounded-xl px-4 py-2.5">
                                        <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center">
                                            <Icon className="w-3.5 h-3.5 text-white" />
                                        </div>
                                        <span className="text-white/70 text-sm">{label}</span>
                                        <Loader2 className="ml-auto w-3.5 h-3.5 animate-spin text-white/40" />
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {agent.status === 'loading-questions' && (
                        <>
                            <h2 className="text-xl font-bold text-white mb-2">
                                Preparing your interview…
                            </h2>
                            <p className="text-white/60 text-sm mb-6">
                                Alicia is getting ready to meet you.
                            </p>
                            {/* Animated loading waveform */}
                            <div className="flex items-end justify-center gap-0.5 h-10 mb-4">
                                {LOADING_BARS.map((bar, i) => (
                                    <div
                                        key={i}
                                        className="w-1.5 rounded-full bg-white/50"
                                        style={{
                                            animation: `wave ${bar.duration}s ease-in-out infinite`,
                                            animationDelay: `${bar.delay}s`,
                                            height: '8px',
                                        }}
                                    />
                                ))}
                            </div>
                            <div className="flex items-center justify-center gap-2 text-white/50 text-sm">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Loading questions…
                            </div>
                        </>
                    )}
                </div>

                <style>{`
          @keyframes wave {
            0%, 100% { transform: scaleY(0.3); }
            50%       { transform: scaleY(1); }
          }
        `}</style>
            </div>
        )
    }

    // ── ACTIVE SESSION ─────────────────────────────────────────────────────────
    return (
        <div
            className="h-screen flex flex-col overflow-hidden"
            style={{ background: '#0f0e2e' }}
        >
            {/* ── Top bar ──────────────────────────────────────────────────────── */}
            <div
                className="flex items-center justify-between px-5 py-3 shrink-0 border-b border-white/10"
                style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(12px)' }}
            >
                {/* Left: logo + title */}
                <Link href="/" className="flex items-center gap-2 group">
                    <ResonanceLogo className="w-7 h-7" />
                    <div>
                        <p className="text-white font-extrabold text-sm leading-none">Resonance</p>
                        <p className="text-white/40 text-[10px] leading-none mt-0.5 truncate max-w-45">
                            {jobTitle}
                        </p>
                    </div>
                </Link>

                {/* Center: live badge */}
                <div className="flex items-center gap-2 bg-red-500/20 border border-red-400/30
          px-3 py-1.5 rounded-full">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-red-300 text-xs font-semibold">LIVE</span>
                </div>

                {/* Right: candidate name */}
                <div className="text-white/50 text-xs font-mono">{name}</div>
            </div>

            {/* ── Main content ─────────────────────────────────────────────────── */}
            <div className="flex flex-1 min-h-0 gap-0">

                {/* Left: agent tile + user webcam */}
                <div
                    className="relative flex-1 min-h-0 p-3"
                    style={{ transition: 'all 0.3s' }}
                >
                    <AgentTile
                        status={agent.status}
                        waveformLevel={agent.waveformLevel}
                        questionNum={agent.currentQuestion}
                        totalQ={agent.totalQuestions}
                    />

                    {/* User webcam — bottom-left overlay inside the agent tile */}
                    <UserTile
                        videoRef={agent.videoRef}
                        name={name}
                        isCameraOff={agent.isCameraOff}
                        isMuted={agent.isMuted}
                    />
                </div>

                {/* Right: chat panel */}
                {!isChatHidden && (
                    <div
                        className="w-80 lg:w-96 shrink-0 p-3 pl-0 flex flex-col"
                        style={{ minHeight: 0 }}
                    >
                        <ChatPanel
                            messages={agent.messages}
                            candidateName={name}
                            status={agent.status}
                            currentQuestion={agent.currentQuestion}
                            totalQuestions={agent.totalQuestions}
                        />
                    </div>
                )}
            </div>

            {/* ── Control bar ──────────────────────────────────────────────────── */}
            <ControlBar
                isMuted={agent.isMuted}
                isCameraOff={agent.isCameraOff}
                isChatHidden={isChatHidden}
                callSeconds={agent.callSeconds}
                onToggleMic={agent.toggleMute}
                onToggleCam={agent.toggleCamera}
                onToggleChat={() => setIsChatHidden(h => !h)}
                onEndCall={agent.endCall}
            />

            <style>{`
        @keyframes wave {
          0%, 100% { transform: scaleY(0.3); }
          50%       { transform: scaleY(1);   }
        }
      `}</style>
        </div>
    )
}