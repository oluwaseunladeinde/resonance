'use client'

/**
 * components/interview/session/control-bar.tsx
 * ---------------------------------------------------------------------------
 * Bottom control bar — Google Meet style.
 * Controls: Mic toggle, Camera toggle, Chat toggle, End call.
 * Shows call timer in the center.
 */

import {
    Mic, MicOff, Video, VideoOff,
    PhoneOff, MessageSquare, MessageSquareOff,
} from 'lucide-react'

interface ControlBarProps {
    isMuted: boolean
    isCameraOff: boolean
    isChatHidden: boolean
    callSeconds: number
    onToggleMic: () => void
    onToggleCam: () => void
    onToggleChat: () => void
    onEndCall: () => void
}

function fmtTime(s: number): string {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

interface CtrlBtnProps {
    icon: React.ReactNode
    label: string
    onClick: () => void
    active?: boolean   // true = toggled ON (e.g. muted = red)
    danger?: boolean   // true = red (end call)
    disabled?: boolean
}

function CtrlBtn({ icon, label, onClick, active, danger, disabled }: CtrlBtnProps) {
    let bg = 'rgba(255,255,255,0.1)'
    let hover = 'rgba(255,255,255,0.2)'
    let color = 'white'

    if (active) { bg = 'rgba(239,68,68,0.8)'; hover = 'rgba(239,68,68,1)' }
    if (danger) { bg = '#EF4444'; hover = '#DC2626'; }

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className="flex flex-col items-center gap-1.5 group disabled:opacity-40 disabled:cursor-not-allowed"
        >
            <div
                className="w-12 h-12 rounded-full flex items-center justify-center
          transition-all duration-150"
                style={{ background: bg, color }}
                onMouseEnter={e => { if (!disabled) (e.currentTarget as HTMLDivElement).style.background = hover }}
                onMouseLeave={e => { if (!disabled) (e.currentTarget as HTMLDivElement).style.background = bg }}
            >
                {icon}
            </div>
            <span className="text-[10px] font-medium text-white/70 group-hover:text-white transition-colors">
                {label}
            </span>
        </button>
    )
}

export function ControlBar({
    isMuted,
    isCameraOff,
    isChatHidden,
    callSeconds,
    onToggleMic,
    onToggleCam,
    onToggleChat,
    onEndCall,
}: ControlBarProps) {
    return (
        <div
            className="flex items-center justify-between px-8 py-4 shrink-0"
            style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(12px)' }}
        >
            {/* Left — timer + call info */}
            <div className="flex items-center gap-3 min-w-30">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-white font-mono text-sm font-semibold">
                    {fmtTime(callSeconds)}
                </span>
            </div>

            {/* Center — controls */}
            <div className="flex items-center gap-6">
                <CtrlBtn
                    icon={isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    label={isMuted ? 'Unmute' : 'Mute'}
                    onClick={onToggleMic}
                    active={isMuted}
                />

                <CtrlBtn
                    icon={isCameraOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                    label={isCameraOff ? 'Start video' : 'Stop video'}
                    onClick={onToggleCam}
                    active={isCameraOff}
                />

                {/* End call — larger + red */}
                <button
                    onClick={onEndCall}
                    className="flex flex-col items-center gap-1.5 group"
                >
                    <div
                        className="w-14 h-14 rounded-full flex items-center justify-center
              transition-all duration-150 hover:scale-105"
                        style={{ background: '#EF4444' }}
                    >
                        <PhoneOff className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-[10px] font-medium text-white/70">End call</span>
                </button>

                <CtrlBtn
                    icon={isChatHidden
                        ? <MessageSquareOff className="w-5 h-5" />
                        : <MessageSquare className="w-5 h-5" />
                    }
                    label={isChatHidden ? 'Show chat' : 'Hide chat'}
                    onClick={onToggleChat}
                />
            </div>

            {/* Right — branding */}
            <div className="min-w-30 flex justify-end">
                <span className="text-white/40 text-xs font-mono">Resonance AI</span>
            </div>
        </div>
    )
}