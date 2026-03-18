/**
 * app/api/interview/speak/route.ts
 * ---------------------------------------------------------------------------
 * Server-side proxy for the Murf Falcon TTS streaming API.
 *
 * WHY A PROXY:
 * The Murf API key must never be sent to the browser. This Route Handler
 * receives the text to speak, adds the Authorization header server-side,
 * calls Murf Falcon, and pipes the raw MP3 audio bytes back to the browser
 * as a ReadableStream. The client decodes and plays via Web Audio API.
 *
 * MURF FALCON ENDPOINT:
 *   POST https://us-east.api.murf.ai/v1/speech/stream
 *   - model: "FALCON"  (~130 ms latency)
 *   - voiceId: "Alicia" (en-US, Conversation)
 *   - format: "MP3"    (browser-compatible, no extra codec needed)
 *   - sampleRate: 24000
 */

import { NextRequest, NextResponse } from 'next/server'

const MURF_ENDPOINT = 'https://us-east.api.murf.ai/v1/speech/stream'
const MURF_ENDPOINT_II = 'https://global.api.murf.ai/v1/speech/stream'

export async function POST(req: NextRequest) {
    const apiKey = process.env.MURF_API_KEY
    if (!apiKey) {
        return NextResponse.json(
            { error: 'MURF_API_KEY is not configured on the server.' },
            { status: 500 }
        )
    }

    let text: string
    try {
        const body = await req.json()
        text = (body.text ?? '').trim()
        if (!text) throw new Error('empty')
    } catch {
        return NextResponse.json({ error: 'text field is required' }, { status: 400 })
    }

    // Forward to Murf Falcon — keep API key server-side only
    let murfRes: Response
    try {
        murfRes = await fetch(MURF_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': apiKey,
            },
            body: JSON.stringify({
                text,
                voiceId: 'Alicia',
                model: 'FALCON',
                locale: 'en-US',
                style: 'Conversation',
                format: 'MP3',
                sampleRate: 24000,
                channelType: 'MONO',
            }),
        })
    } catch (err) {
        console.error('[/api/interview/speak] network error:', err)
        return NextResponse.json({ error: 'Could not reach Murf API' }, { status: 502 })
    }

    if (!murfRes.ok) {
        const body = await murfRes.text().catch(() => '')
        console.error(`[/api/interview/speak] Murf ${murfRes.status}:`, body)
        return NextResponse.json(
            { error: `Murf API error: ${murfRes.status}` },
            { status: murfRes.status }
        )
    }

    // Pipe the chunked MP3 stream directly back to the browser
    return new NextResponse(murfRes.body, {
        status: 200,
        headers: {
            'Content-Type': 'audio/mpeg',
            'Transfer-Encoding': 'chunked',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
        },
    })
}