import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LOCAL_SPEECH_URL = process.env.LOCAL_SPEECH_URL || 'http://127.0.0.1:8000';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof Blob) || file.size === 0) {
      return NextResponse.json({ error: 'A non-empty WAV audio file is required.' }, { status: 400 });
    }

    const upstream = new FormData();
    upstream.append('file', file, 'transmission.wav');
    const response = await fetch(`${LOCAL_SPEECH_URL}/transcribe`, {
      method: 'POST',
      body: upstream,
      cache: 'no-store',
      signal: AbortSignal.timeout(120_000),
    });

    if (!response.ok) {
      const details = await response.text();
      return NextResponse.json({ error: `Local Whisper error: ${details}` }, { status: response.status });
    }

    const result = await response.json();
    if (typeof result.text !== 'string') {
      return NextResponse.json({ error: 'Local Whisper returned an invalid response.' }, { status: 502 });
    }
    return NextResponse.json({ text: result.text });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown local STT error';
    return NextResponse.json({ error: `Cannot reach local Whisper service at ${LOCAL_SPEECH_URL}: ${message}` }, { status: 502 });
  }
}
