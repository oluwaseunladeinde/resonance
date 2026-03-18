'use client'

/**
 * components/interview/session/use-interview-agent.ts
 * ---------------------------------------------------------------------------
 * Central hook that orchestrates the entire interview session:
 *
 *   1. getUserMedia() — camera + microphone permissions
 *   2. generateInterviewScript() — builds question list from job data
 *   3. speakQuestion() — calls /api/interview/speak, streams MP3, plays via
 *      Web Audio API, animates waveform from AnalyserNode frequency data
 *   4. listenForAnswer() — starts SpeechRecognition after AI finishes speaking,
 *      live-updates transcript, auto-advances after silence
 *   5. Repeat steps 3–4 for each question
 *   6. End session — cleanup streams + navigate to ended state
 *
 * All state is exported so UI components stay dumb/presentational.
 */

import {
    useState, useEffect, useRef, useCallback,
} from 'react'
import {
    generateInterviewScript,
    type InterviewQuestion,
} from '@/lib/interview/question-engine'

// ─── Types ────────────────────────────────────────────────────────────────────

export type AgentStatus =
    | 'idle'
    | 'requesting-permissions'
    | 'loading-questions'
    | 'speaking'
    | 'listening'
    | 'thinking'
    | 'ended'

export type ChatMessage = {
    id: string
    speaker: 'ai' | 'candidate'
    text: string
    timestamp: Date
    partial?: boolean   // true while SpeechRecognition is mid-utterance
}

export type WaveformLevel = number   // 0–1, driven by AnalyserNode

// ─── Web Speech API type shim ─────────────────────────────────────────────────
// SpeechRecognition is a browser API that TypeScript doesn't fully type in all
// configurations. We define our own minimal interface here so the file compiles
// regardless of which @types/web version is installed, and augment Window with
// the webkit-prefixed variant used by Chrome/Edge.

interface ISpeechRecognitionEvent {
    resultIndex: number
    results: {
        length: number
        [index: number]: {
            isFinal: boolean
            [index: number]: { transcript: string }
        }
    }
}

interface ISpeechRecognitionErrorEvent {
    error: string
}

interface ISpeechRecognition extends EventTarget {
    continuous: boolean
    interimResults: boolean
    lang: string
    maxAlternatives: number
    start(): void
    stop(): void
    abort(): void
    onstart: ((this: ISpeechRecognition, ev: Event) => void) | null
    onend: ((this: ISpeechRecognition, ev: Event) => void) | null
    onresult: ((this: ISpeechRecognition, ev: ISpeechRecognitionEvent) => void) | null
    onerror: ((this: ISpeechRecognition, ev: ISpeechRecognitionErrorEvent) => void) | null
}

interface ISpeechRecognitionConstructor {
    new(): ISpeechRecognition
}

declare global {
    interface Window {
        SpeechRecognition: ISpeechRecognitionConstructor | undefined
        webkitSpeechRecognition: ISpeechRecognitionConstructor | undefined
    }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useInterviewAgent({
    interviewId,
    candidateName,
    jobTitle,
    jobDescription,
}: {
    interviewId: string
    candidateName: string
    jobTitle: string
    jobDescription: string | null
}) {
    // ── State ──────────────────────────────────────────────────────────────────
    const [status, setStatus] = useState<AgentStatus>('idle')
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [currentQuestion, setCurrentQuestion] = useState(0)
    const [totalQuestions, setTotalQuestions] = useState(0)
    const [waveformLevel, setWaveformLevel] = useState(0)
    const [isMuted, setIsMuted] = useState(false)
    const [isCameraOff, setIsCameraOff] = useState(false)
    const [callSeconds, setCallSeconds] = useState(0)
    const [permError, setPermError] = useState<string | null>(null)

    // ── Refs ───────────────────────────────────────────────────────────────────
    const videoRef = useRef<HTMLVideoElement>(null)
    const mediaStreamRef = useRef<MediaStream | null>(null)
    const audioContextRef = useRef<AudioContext | null>(null)
    const analyserRef = useRef<AnalyserNode | null>(null)
    const questionsRef = useRef<InterviewQuestion[]>([])
    const questionIndexRef = useRef(0)
    const recognitionRef = useRef<ISpeechRecognition | null>(null)
    const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const animFrameRef = useRef<number>(0)
    const isMutedRef = useRef(false)   // sync ref for mic track toggle
    const isEndedRef = useRef(false)   // guard against double-advance

    // ── Timer ──────────────────────────────────────────────────────────────────
    useEffect(() => {
        if (status === 'idle' || status === 'requesting-permissions' ||
            status === 'loading-questions' || status === 'ended') return
        const t = setInterval(() => setCallSeconds(s => s + 1), 1000)
        return () => clearInterval(t)
    }, [status])

    // ── Submit completed interview to server ─────────────────────────────────────
    const submitComplete = useCallback(async (
        finalMessages: ChatMessage[],
        durationSecs: number,
    ) => {
        try {
            await fetch(`/api/interview/${interviewId}/complete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    transcript: finalMessages
                        .filter(m => !m.partial)
                        .map(m => ({ speaker: m.speaker, text: m.text })),
                    callDurationSecs: durationSecs,
                    candidateName,
                    jobTitle,
                    jobDescription,
                }),
            })
        } catch (err) {
            // Non-fatal — session still shows as ended to the candidate
            console.error('[submitComplete] failed:', err)
        }
    }, [interviewId, candidateName, jobTitle, jobDescription])

    // ── Chat helpers ───────────────────────────────────────────────────────────
    const pushMessage = useCallback((
        speaker: 'ai' | 'candidate',
        text: string,
        partial = false,
    ): string => {
        const id = `${speaker}-${Date.now()}`
        setMessages(prev => [...prev, { id, speaker, text, timestamp: new Date(), partial }])
        return id
    }, [])

    const updateMessage = useCallback((id: string, text: string, partial = false) => {
        setMessages(prev => prev.map(m => m.id === id ? { ...m, text, partial } : m))
    }, [])

    // ── Waveform animation via AnalyserNode ────────────────────────────────────
    const startWaveform = useCallback(() => {
        if (!analyserRef.current) return
        const analyser = analyserRef.current
        const data = new Uint8Array(analyser.frequencyBinCount)

        function tick() {
            analyser.getByteFrequencyData(data)
            const avg = data.slice(0, 64).reduce((s, v) => s + v, 0) / 64
            setWaveformLevel(avg / 255)
            animFrameRef.current = requestAnimationFrame(tick)
        }
        animFrameRef.current = requestAnimationFrame(tick)
    }, [])

    const stopWaveform = useCallback(() => {
        cancelAnimationFrame(animFrameRef.current)
        setWaveformLevel(0)
    }, [])

    // ── Speak via Murf Falcon ──────────────────────────────────────────────────
    const speakText = useCallback(async (text: string): Promise<void> => {
        setStatus('speaking')

        // Add AI message to chat immediately
        pushMessage('ai', text)

        try {
            const res = await fetch('/api/interview/speak', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text }),
            })

            if (!res.ok || !res.body) {
                console.error('[speakText] API error', res.status)
                return
            }

            // Decode streaming MP3 via Web Audio API
            const ctx = audioContextRef.current!
            const reader = res.body.getReader()
            const chunks: Uint8Array[] = []

            // Collect all chunks first (MP3 needs full data for decoding)
            while (true) {
                const { done, value } = await reader.read()
                if (done) break
                if (value) chunks.push(value)
            }

            // Concatenate into single buffer
            const total = chunks.reduce((n, c) => n + c.byteLength, 0)
            const buffer = new Uint8Array(total)
            let offset = 0
            for (const chunk of chunks) {
                buffer.set(chunk, offset)
                offset += chunk.byteLength
            }

            // Decode MP3 → AudioBuffer → play
            const audioBuffer = await ctx.decodeAudioData(buffer.buffer)
            const source = ctx.createBufferSource()
            source.buffer = audioBuffer

            // Route through analyser for waveform visualisation
            source.connect(analyserRef.current!)
            analyserRef.current!.connect(ctx.destination)
            source.start()
            startWaveform()

            await new Promise<void>(resolve => {
                source.onended = () => {
                    stopWaveform()
                    resolve()
                }
            })
        } catch (err) {
            console.error('[speakText] error:', err)
            stopWaveform()
        }
    }, [pushMessage, startWaveform, stopWaveform])

    // ── Listen for candidate answer ────────────────────────────────────────────
    const listenForAnswer = useCallback((): Promise<void> => {
        return new Promise(resolve => {
            const SR: ISpeechRecognitionConstructor | undefined =
                window.SpeechRecognition ?? window.webkitSpeechRecognition

            if (!SR) {
                // Browser doesn't support SpeechRecognition — skip listening
                setTimeout(resolve, 3000)
                return
            }

            setStatus('listening')

            const rec: ISpeechRecognition = new SR()
            recognitionRef.current = rec
            rec.continuous = true
            rec.interimResults = true
            rec.lang = 'en-US'
            rec.maxAlternatives = 1

            let partialMsgId = ''
            let finalText = ''

            // Reset silence timer on every speech event
            const resetSilence = () => {
                if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current)
                silenceTimerRef.current = setTimeout(() => {
                    rec.stop()
                }, 2500)  // 2.5s of silence → done
            }

            rec.onstart = () => {
                partialMsgId = pushMessage('candidate', '…', true)
                resetSilence()
            }

            rec.onresult = (e: ISpeechRecognitionEvent) => {
                resetSilence()
                let interim = ''
                for (let i = e.resultIndex; i < e.results.length; i++) {
                    if (e.results[i].isFinal) {
                        finalText += e.results[i][0].transcript + ' '
                    } else {
                        interim += e.results[i][0].transcript
                    }
                }
                const display = (finalText + interim).trim()
                if (partialMsgId) updateMessage(partialMsgId, display || '…', true)
            }

            rec.onend = () => {
                if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current)
                const answered = finalText.trim()
                if (partialMsgId) {
                    updateMessage(partialMsgId, answered || '(no response detected)', false)
                }
                setStatus('thinking')
                resolve()
            }

            rec.onerror = (e: ISpeechRecognitionErrorEvent) => {
                console.warn('[SpeechRecognition] error:', e.error)
                if (partialMsgId) updateMessage(partialMsgId, finalText.trim() || '(mic error)', false)
                resolve()
            }

            // Guard: if not muted, start recognition
            if (!isMutedRef.current) {
                try { rec.start() } catch { }
            } else {
                // Muted — wait a beat and skip
                setTimeout(() => { setStatus('thinking'); resolve() }, 1500)
            }
        })
    }, [pushMessage, updateMessage])

    // ── Advance to next question ───────────────────────────────────────────────
    const advanceToNext = useCallback(async () => {
        if (isEndedRef.current) return

        const nextIndex = questionIndexRef.current + 1
        const questions = questionsRef.current

        if (nextIndex >= questions.length) {
            // All questions done — wrap up
            isEndedRef.current = true
            await speakText(
                `Thank you so much, ${candidateName}. That wraps up our interview. ` +
                `You did great! Your responses will be reviewed and you'll hear back soon. ` +
                `Have a wonderful day!`
            )
            // Capture current state for submission
            setMessages(prev => {
                submitComplete(prev, callSeconds)
                return prev
            })
            setStatus('ended')
            return
        }

        questionIndexRef.current = nextIndex
        setCurrentQuestion(nextIndex)

        const q = questions[nextIndex]
        await speakText(q.text)
        if (!isEndedRef.current) await listenForAnswer()
        if (!isEndedRef.current) advanceToNext()
    }, [speakText, listenForAnswer, candidateName, submitComplete, callSeconds])

    // ── Start the entire interview ─────────────────────────────────────────────
    const startInterview = useCallback(async () => {
        isEndedRef.current = false
        questionIndexRef.current = 0

        setStatus('requesting-permissions')
        setPermError(null)

        // 1. Request camera + microphone
        let stream: MediaStream
        try {
            stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 1280, height: 720, facingMode: 'user' },
                audio: { echoCancellation: true, noiseSuppression: true },
            })
        } catch (err: unknown) {
            const msg = err instanceof DOMException && err.name === 'NotAllowedError'
                ? 'Camera and microphone access was denied. Please allow permissions and refresh.'
                : 'Could not access camera or microphone. Check your device settings.'
            setPermError(msg)
            setStatus('idle')
            return
        }

        mediaStreamRef.current = stream

        // Attach video feed
        if (videoRef.current) {
            videoRef.current.srcObject = stream
            videoRef.current.play().catch(() => { })
        }

        // Set up Web Audio context + analyser
        const ctx = new AudioContext()
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 256
        analyser.smoothingTimeConstant = 0.75
        audioContextRef.current = ctx
        analyserRef.current = analyser

        setStatus('loading-questions')

        // 2. Generate questions
        const questions = generateInterviewScript(candidateName, jobTitle, jobDescription)
        questionsRef.current = questions
        setTotalQuestions(questions.length - 1)  // -1 to exclude greeting
        setCurrentQuestion(0)

        // Small delay so UI can show "ready" state
        await new Promise(r => setTimeout(r, 800))

        // 3. Kick off — greeting is question[0]
        const greeting = questions[0]
        await speakText(greeting.text)
        await listenForAnswer()
        advanceToNext()
    }, [candidateName, jobTitle, jobDescription, speakText, listenForAnswer, advanceToNext])

    // ── End call ──────────────────────────────────────────────────────────────
    const endCall = useCallback(() => {
        isEndedRef.current = true

        // Stop recognition
        try { recognitionRef.current?.stop() } catch { }

        // Stop all media tracks
        mediaStreamRef.current?.getTracks().forEach(t => t.stop())

        // Close audio context
        audioContextRef.current?.close().catch(() => { })

        stopWaveform()

        // Submit transcript + generate summary
        setMessages(prev => {
            setCallSeconds(secs => {
                submitComplete(prev, secs)
                return secs
            })
            return prev
        })

        setStatus('ended')
    }, [stopWaveform, submitComplete])

    // ── Toggle mute ───────────────────────────────────────────────────────────
    const toggleMute = useCallback(() => {
        const next = !isMutedRef.current
        isMutedRef.current = next
        setIsMuted(next)
        mediaStreamRef.current?.getAudioTracks().forEach(t => {
            t.enabled = !next
        })
    }, [])

    // ── Toggle camera ─────────────────────────────────────────────────────────
    const toggleCamera = useCallback(() => {
        setIsCameraOff(prev => {
            const next = !prev
            mediaStreamRef.current?.getVideoTracks().forEach(t => {
                t.enabled = !next
            })
            return next
        })
    }, [])

    // ── Cleanup on unmount ────────────────────────────────────────────────────
    useEffect(() => {
        return () => {
            isEndedRef.current = true
            try { recognitionRef.current?.stop() } catch { }
            mediaStreamRef.current?.getTracks().forEach(t => t.stop())
            audioContextRef.current?.close().catch(() => { })
            cancelAnimationFrame(animFrameRef.current)
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current)
        }
    }, [])

    return {
        // State
        status,
        messages,
        currentQuestion,
        totalQuestions,
        waveformLevel,
        isMuted,
        isCameraOff,
        callSeconds,
        permError,
        // Refs
        videoRef,
        // Actions
        startInterview,
        endCall,
        toggleMute,
        toggleCamera,
    }
}