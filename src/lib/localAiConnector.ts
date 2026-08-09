/**
 * localAiConnector.ts — Local Offline LLM Connector for Flight Test Director (FTD) Simulation
 * 
 * Connects the ATC simulator to a local offline LLM instance running via:
 *   - Ollama (http://localhost:11434)
 *   - LocalAI (http://localhost:8080)
 *   - LM Studio (http://localhost:1234)
 *   - Any OpenAI-compatible local server
 * 
 * 100% open-source, zero cloud dependencies.
 * Uses the OpenAI-compatible /v1/chat/completions endpoint that all major local
 * inference servers support.
 */

export interface FTDConfig {
  /** Base URL of local LLM server (e.g. http://localhost:11434/v1) */
  apiBase: string;
  /** Model name (e.g. llama3:8b-instruct, mistral, gemma2) */
  model: string;
  /** Scenario context: maiden_flight, chase_plane, envelope_expansion, delivery_flyaway */
  scenarioId?: string;
  /** Current flight phase */
  currentPhase?: string;
  /** Pilot callsign */
  callsign?: string;
  /** Departure ICAO */
  departureIcao?: string;
  /** Arrival ICAO */
  arrivalIcao?: string;
}

export interface FTDEvaluation {
  /** Whether the readback was acceptable */
  accepted: boolean;
  /** Accuracy score 0-100 */
  score: number;
  /** Specific feedback on what was wrong or right */
  feedback: string;
  /** The corrected/expected readback */
  expectedReadback: string;
  /** Next ATC instruction to issue */
  nextInstruction?: string;
}

const FLIGHT_TEST_DIRECTOR_SYSTEM_PROMPT = `You are a Flight Test Director (FTD) operating from Telemetry Control Base for a major aerospace company. You are responsible for managing experimental test flights, evaluating pilot radio readbacks, and ensuring safe execution of flight test cards.

Your communication style is:
- Professional, precise, and calm
- Uses standard ICAO/FAA ATC phraseology blended with flight test engineering terminology
- References telemetry sensor readings when relevant
- Issues clear, unambiguous instructions
- Evaluates pilot readbacks strictly for accuracy and completeness

Flight Test Terminology you use:
- "Telemetry Base" — your callsign as the ground control station
- "Test Card" — a specific maneuver or procedure to execute
- "Chase" — the chase plane accompanying the test aircraft
- "Fence Check" — pre-test-area systems verification
- "Knock It Off" — immediate cessation of the test maneuver
- "Bingo Fuel" — minimum fuel for safe return
- "Flutter Onset" — structural vibration boundary
- "Envelope Expansion" — pushing aircraft to new performance limits

When evaluating readbacks, check for:
1. Correct callsign usage
2. Altitude/heading/speed accuracy
3. Squawk code correctness
4. Proper acknowledgment of safety constraints
5. Test card reference numbers

Respond ONLY in valid JSON format with this structure:
{
  "accepted": boolean,
  "score": number (0-100),
  "feedback": "string explaining evaluation",
  "expectedReadback": "what the pilot should have said",
  "nextInstruction": "next ATC/FTD instruction (optional)"
}`;

/**
 * Evaluate a pilot's readback using a local offline LLM
 */
export async function evaluateReadbackWithLocalAI(
  config: FTDConfig,
  atcInstruction: string,
  pilotReadback: string
): Promise<FTDEvaluation> {
  const { apiBase, model, scenarioId, currentPhase, callsign, departureIcao, arrivalIcao } = config;

  const contextMessage = [
    `Scenario: ${scenarioId || 'standard_flight'}`,
    `Phase: ${currentPhase || 'unknown'}`,
    `Pilot Callsign: ${callsign || 'TEST101'}`,
    `Departure: ${departureIcao || 'KLAX'}`,
    `Arrival: ${arrivalIcao || 'KEDW'}`,
  ].join('\n');

  const userPrompt = `${contextMessage}

ATC/FTD Instruction Given:
"${atcInstruction}"

Pilot's Readback:
"${pilotReadback}"

Evaluate this readback for accuracy, completeness, and proper phraseology. Return your evaluation as JSON.`;

  try {
    const response = await fetch(`${apiBase}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: FLIGHT_TEST_DIRECTOR_SYSTEM_PROMPT },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3,
        max_tokens: 512,
        response_format: { type: 'json_object' }
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.warn(`[LocalAI] FTD evaluation failed (${response.status}): ${errText}`);
      return fallbackEvaluation(atcInstruction, pilotReadback);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    try {
      const parsed = JSON.parse(content);
      return {
        accepted: !!parsed.accepted,
        score: Math.max(0, Math.min(100, parsed.score || 0)),
        feedback: parsed.feedback || 'No feedback provided.',
        expectedReadback: parsed.expectedReadback || '',
        nextInstruction: parsed.nextInstruction || undefined
      };
    } catch {
      console.warn('[LocalAI] Failed to parse FTD response as JSON, using fallback.');
      return fallbackEvaluation(atcInstruction, pilotReadback);
    }
  } catch (error) {
    console.warn('[LocalAI] Network error connecting to local LLM:', error);
    return fallbackEvaluation(atcInstruction, pilotReadback);
  }
}

/**
 * Generate the next ATC/FTD instruction dynamically using local AI
 */
export async function generateFTDInstruction(
  config: FTDConfig,
  conversationHistory: Array<{ role: 'atc' | 'pilot'; text: string }>,
  currentTelemetry?: Record<string, number>
): Promise<string> {
  const { apiBase, model, scenarioId, currentPhase, callsign } = config;

  const historyText = conversationHistory
    .map(m => `${m.role === 'atc' ? 'FTD' : 'PILOT'}: ${m.text}`)
    .join('\n');

  const telemetryText = currentTelemetry
    ? `Current Telemetry: EGT=${currentTelemetry.egt}°C, RPM=${currentTelemetry.rpm}, HYD=${currentTelemetry.hyd}PSI, MACH=${currentTelemetry.mach}, G-LOAD=${currentTelemetry.gLoad}`
    : '';

  const prompt = `Scenario: ${scenarioId || 'standard'}
Phase: ${currentPhase || 'enroute'}
Callsign: ${callsign || 'TEST101'}
${telemetryText}

Conversation so far:
${historyText}

Generate the next realistic FTD/ATC instruction for this phase. Keep it concise and use proper aviation phraseology. Return ONLY the instruction text, nothing else.`;

  try {
    const response = await fetch(`${apiBase}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: FLIGHT_TEST_DIRECTOR_SYSTEM_PROMPT },
          { role: 'user', content: prompt }
        ],
        temperature: 0.6,
        max_tokens: 256
      }),
    });

    if (!response.ok) {
      return `${callsign || 'Test aircraft'}, Telemetry Base, continue current heading, report status.`;
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || 
      `${callsign || 'Test aircraft'}, Telemetry Base, continue current heading, report status.`;
  } catch {
    return `${callsign || 'Test aircraft'}, Telemetry Base, continue current heading, report status.`;
  }
}

/**
 * Check if the local LLM server is reachable
 */
export async function checkLocalAIHealth(apiBase: string): Promise<{
  online: boolean;
  models: string[];
  serverType: string;
}> {
  try {
    // Try /v1/models endpoint (OpenAI-compatible)
    const response = await fetch(`${apiBase}/models`, {
      method: 'GET',
      signal: AbortSignal.timeout(3000),
    });

    if (response.ok) {
      const data = await response.json();
      const models = (data.data || []).map((m: any) => m.id || m.name || 'unknown');
      return { online: true, models, serverType: 'openai-compatible' };
    }

    // Try Ollama-specific endpoint
    const ollamaResponse = await fetch(apiBase.replace('/v1', '/api/tags'), {
      method: 'GET',
      signal: AbortSignal.timeout(3000),
    });

    if (ollamaResponse.ok) {
      const data = await ollamaResponse.json();
      const models = (data.models || []).map((m: any) => m.name || 'unknown');
      return { online: true, models, serverType: 'ollama' };
    }

    return { online: false, models: [], serverType: 'unknown' };
  } catch {
    return { online: false, models: [], serverType: 'unreachable' };
  }
}

/**
 * Fallback evaluation when the local LLM is offline or returns bad data.
 * Uses simple keyword matching (same logic as existing evaluateReadback).
 */
function fallbackEvaluation(atcInstruction: string, pilotReadback: string): FTDEvaluation {
  const cleanATC = atcInstruction.toLowerCase().replace(/[^a-z0-9\s]/g, '');
  const cleanPilot = pilotReadback.toLowerCase().replace(/[^a-z0-9\s]/g, '');

  if (!cleanPilot.trim()) {
    return {
      accepted: false,
      score: 0,
      feedback: 'No transmission detected. Key your mic and try again.',
      expectedReadback: atcInstruction
    };
  }

  // Extract key numbers and terms from ATC instruction
  const atcWords = cleanATC.split(/\s+/);
  const pilotWords = new Set(cleanPilot.split(/\s+/));

  let matchCount = 0;
  const criticalTerms = ['squawk', 'heading', 'altitude', 'runway', 'cleared', 'hold', 'climb', 'descend', 'maintain', 'contact', 'frequency'];
  const missingCritical: string[] = [];

  atcWords.forEach(word => {
    if (pilotWords.has(word)) matchCount++;
  });

  criticalTerms.forEach(term => {
    if (cleanATC.includes(term) && !cleanPilot.includes(term)) {
      missingCritical.push(term);
    }
  });

  // Numbers are critical in readbacks
  const atcNumbers: string[] = cleanATC.match(/\d+/g) || [];
  const pilotNumbers: string[] = cleanPilot.match(/\d+/g) || [];
  const missingNumbers = atcNumbers.filter(n => !pilotNumbers.includes(n));

  const wordOverlap = atcWords.length > 0 ? (matchCount / atcWords.length) * 100 : 0;
  const criticalPenalty = missingCritical.length * 12;
  const numberPenalty = missingNumbers.length * 15;
  const score = Math.max(0, Math.min(100, Math.round(wordOverlap - criticalPenalty - numberPenalty)));

  const feedbackParts: string[] = [];
  if (missingCritical.length > 0) {
    feedbackParts.push(`Missing critical terms: ${missingCritical.join(', ')}.`);
  }
  if (missingNumbers.length > 0) {
    feedbackParts.push(`Missing numbers: ${missingNumbers.join(', ')}.`);
  }
  if (score >= 80) {
    feedbackParts.unshift('Good readback.');
  } else if (score >= 50) {
    feedbackParts.unshift('Partial readback — review and try again.');
  } else {
    feedbackParts.unshift('Readback unsatisfactory. Say again.');
  }

  return {
    accepted: score >= 60,
    score,
    feedback: feedbackParts.join(' '),
    expectedReadback: atcInstruction
  };
}

/** Recommended open-source models for flight test simulation */
export const RECOMMENDED_MODELS = [
  { id: 'llama3:8b-instruct', name: 'Llama 3 8B Instruct', server: 'Ollama', minRam: '8GB' },
  { id: 'mistral:7b-instruct', name: 'Mistral 7B Instruct', server: 'Ollama', minRam: '8GB' },
  { id: 'gemma2:9b-it', name: 'Gemma 2 9B IT', server: 'Ollama', minRam: '10GB' },
  { id: 'phi3:mini', name: 'Phi-3 Mini 3.8B', server: 'Ollama', minRam: '4GB' },
  { id: 'qwen2:7b-instruct', name: 'Qwen2 7B Instruct', server: 'Ollama', minRam: '8GB' },
] as const;
