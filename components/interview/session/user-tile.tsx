'use client'

/**
 * components/interview/session/user-tile.tsx
 * ---------------------------------------------------------------------------
 * Bottom-left overlay tile showing the candidate's live webcam feed.
 * When camera is off, shows initials avatar instead.
 * Mirrors the video horizontally (selfie view — standard for video calls).
 */

import { RefObject } from 'react'
import { VideoOff } from 'lucide-react'

interface UserTileProps {
    videoRef: RefObject<HTMLVideoElement | null>
    name: string
    isCameraOff: boolean
    isMuted: boolean
}

function getInitials(name: string): string {
    return name
        .trim()
        .split(' ')
        .map(w => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase() || 'ME'
}

export function UserTile({ videoRef, name, isCameraOff, isMuted }: UserTileProps) {
    const initials = getInitials(name)

    return (
        <div
            className="absolute bottom-4 left-4 z-20 rounded-xl overflow-hidden
        border-2 border-white/20"
            style={{
                width: '180px',
                height: '135px',
                background: '#111827',
                boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
            }}
        >
            {/* Camera-off state */}
            {isCameraOff ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2"
                    style={{ background: '#1F2937' }}>
                    <div
                        className="w-12 h-12 rounded-full flex items-center justify-center
              text-white font-bold text-lg"
                        style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)' }}
                    >
                        {initials}
                    </div>
                    <VideoOff className="w-4 h-4 text-white/40" />
                </div>
            ) : (
                /* Live webcam */
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted   /* always mute the local video element — audio comes from mic, not here */
                    className="w-full h-full object-cover"
                    style={{ transform: 'scaleX(-1)' }}   /* mirror for selfie view */
                />
            )}

            {/* Name label */}
            <div
                className="absolute bottom-0 left-0 right-0 px-2 py-1
          bg-linear-to-t from-black/70 to-transparent"
            >
                <div className="flex items-center gap-1.5">
                    {isMuted && (
                        <div className="w-3 h-3 rounded-full bg-red-500 shrink-0" />
                    )}
                    <p className="text-white text-[10px] font-medium truncate">
                        {name}{isMuted ? ' (muted)' : ''}
                    </p>
                </div>
            </div>
        </div>
    )
}