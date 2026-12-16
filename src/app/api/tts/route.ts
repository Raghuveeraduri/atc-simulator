import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LOCAL_SPEECH_URL = process.env.LOCAL_SPEECH_URL || 'http://127.0.0.1:8000';

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const text = payload?.text;
    if (typeof text !== 'string' || !text.trim()) {
      return NextResponse.json({ error: 'Text is required.' }, { status: 400 });
    }

    // Pass the exact text received from the simulator to Piper without correction or rewriting.
    const response = await fetch(`${LOCAL_SPEECH_URL}/speak`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      cache: 'no-store',
      signal: AbortSignal.timeout(60_000),
    });

    if (!response.ok) {
      const details = await response.text();
      return NextResponse.json({ error: `Local Piper error: ${details}` }, { status: response.status });
    }

    const audio = await response.arrayBuffer();
    return new Response(audio, {
      headers: {
        'Content-Type': 'audio/wav',
        'Content-Length': String(audio.byteLength),
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown local TTS error';
    return NextResponse.json({ error: `Cannot reach local Piper service at ${LOCAL_SPEECH_URL}: ${message}` }, { status: 502 });
  }
}
