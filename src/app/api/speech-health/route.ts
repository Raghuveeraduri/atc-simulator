import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LOCAL_SPEECH_URL = process.env.LOCAL_SPEECH_URL || 'http://127.0.0.1:8000';

export async function GET() {
  try {
    const response = await fetch(`${LOCAL_SPEECH_URL}/health`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      return NextResponse.json({ ok: false }, { status: 503 });
    }
    return NextResponse.json(await response.json());
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
