import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { text, voice = 'onyx', apiKey, apiBase } = await request.json();

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    // Default to OpenAI TTS or custom local open-source API Base URL (e.g. LocalAI / Piper API)
    const baseUrl = apiBase ? apiBase.replace(/\/$/, '') : 'https://api.openai.com/v1';
    
    // Custom local open-source servers usually don't require an API Key
    const token = apiKey || process.env.OPENAI_API_KEY || 'local-no-key-required';

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Call TTS API (OpenAI or Local Open-Source clone)
    const response = await fetch(`${baseUrl}/audio/speech`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: 'tts-1',
        input: text,
        voice: voice,
        response_format: 'mp3',
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json({ error: `TTS API error from ${baseUrl}: ${errText}` }, { status: response.status });
    }

    const audioBuffer = await response.arrayBuffer();
    return new Response(audioBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.byteLength.toString(),
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
