/**
 * ResonanceLogo — SVG waveform/sound-wave mark for Resonance AI
 * The icon represents audio waveforms (voice AI) in purple/indigo.
 */
export function ResonanceLogo({ className = "w-8 h-8" }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect width="36" height="36" rx="10" fill="url(#resonance-grad)" />
            {/* Waveform bars — center-tall, shorter at edges */}
            <rect x="5" y="15" width="3" height="6" rx="1.5" fill="white" opacity="0.7" />
            <rect x="10" y="11" width="3" height="14" rx="1.5" fill="white" opacity="0.85" />
            <rect x="15" y="7" width="3" height="22" rx="1.5" fill="white" />
            <rect x="20" y="11" width="3" height="14" rx="1.5" fill="white" opacity="0.85" />
            <rect x="25" y="15" width="3" height="6" rx="1.5" fill="white" opacity="0.7" />
            <defs>
                <linearGradient id="resonance-grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#7C3AED" />
                    <stop offset="100%" stopColor="#4F46E5" />
                </linearGradient>
            </defs>
        </svg>
    )
}