import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as Blob;
    const apiKey = formData.get('apiKey') as string;
    const apiBase = formData.get('apiBase') as string;
    const model = (formData.get('model') as string) || 'whisper-1';

    if (!file) {
      return NextResponse.json({ error: 'Audio file is required' }, { status: 400 });
    }

    // Default to OpenAI transcription or custom local Whisper server (e.g. Faster-Whisper / LocalAI)
    const baseUrl = apiBase ? apiBase.replace(/\/$/, '') : 'https://api.openai.com/v1';
    const token = apiKey || process.env.OPENAI_API_KEY || 'local-no-key-required';

    const openAiFormData = new FormData();
    openAiFormData.append('file', file, 'audio.webm');
    openAiFormData.append('model', model);
    openAiFormData.append('language', 'en');
    openAiFormData.append('prompt', 'Aviation radio call readback. NATO alphabet spelling: alpha, bravo, charlie, delta, echo, foxtrot, golf, hotel, india, juliett, kilo, lima, mike, november, oscar, papa, quebec, romeo, sierra, tango, uniform, victor, whiskey, xray, yankee, zulu. Terms: squawk, altimeter, heading, runway, hold short, cessna, flight level, tree, fife, niner.');

    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${baseUrl}/audio/transcriptions`, {
      method: 'POST',
      headers,
      body: openAiFormData,
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json({ error: `STT API error from ${baseUrl}: ${errText}` }, { status: response.status });
    }

    const result = await response.json();
    return NextResponse.json({ text: result.text });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
