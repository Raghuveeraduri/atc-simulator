/**
 * Unit tests for localAiConnector.ts
 *
 * The private `fallbackEvaluation` function is the offline scoring engine.
 * It is exercised indirectly by calling `evaluateReadbackWithLocalAI` with
 * a mocked `fetch` that always rejects (simulating no local LLM running).
 *
 * The constant `FLIGHT_TEST_DIRECTOR_SYSTEM_PROMPT` is module-private, so
 * we verify its content indirectly by intercepting the outgoing fetch body.
 */

import {
  evaluateReadbackWithLocalAI,
  generateFTDInstruction,
  checkLocalAIHealth,
  RECOMMENDED_MODELS,
  type FTDConfig,
  type FTDEvaluation,
} from '../lib/localAiConnector';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Default config that points at a fake local LLM (always offline in tests). */
const offlineConfig: FTDConfig = {
  apiBase: 'http://localhost:99999/v1',
  model: 'test-model',
  callsign: 'TEST101',
  departureIcao: 'KLAX',
  arrivalIcao: 'KEDW',
};

/**
 * Helper: evaluate readback via the fallback path (offline).
 * Mocks global fetch to reject, forcing fallbackEvaluation.
 */
async function evaluateOffline(
  atcInstruction: string,
  pilotReadback: string,
  config: FTDConfig = offlineConfig,
): Promise<FTDEvaluation> {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = jest.fn().mockRejectedValue(new Error('Network error'));
  try {
    return await evaluateReadbackWithLocalAI(config, atcInstruction, pilotReadback);
  } finally {
    globalThis.fetch = originalFetch;
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('localAiConnector', () => {
  // -----------------------------------------------------------------------
  // RECOMMENDED_MODELS
  // -----------------------------------------------------------------------
  describe('RECOMMENDED_MODELS', () => {
    it('is a non-empty array', () => {
      expect(Array.isArray(RECOMMENDED_MODELS)).toBe(true);
      expect(RECOMMENDED_MODELS.length).toBeGreaterThan(0);
    });

    it('each model has required fields', () => {
      for (const model of RECOMMENDED_MODELS) {
        expect(model).toHaveProperty('id');
        expect(model).toHaveProperty('name');
        expect(model).toHaveProperty('server');
        expect(model).toHaveProperty('minRam');
        expect(typeof model.id).toBe('string');
        expect(typeof model.name).toBe('string');
        expect(model.id.length).toBeGreaterThan(0);
      }
    });

    it('contains at least one Ollama model', () => {
      const ollamaModels = RECOMMENDED_MODELS.filter(m => m.server === 'Ollama');
      expect(ollamaModels.length).toBeGreaterThan(0);
    });
  });

  // -----------------------------------------------------------------------
  // FLIGHT_TEST_DIRECTOR_SYSTEM_PROMPT (tested indirectly)
  // -----------------------------------------------------------------------
  describe('FLIGHT_TEST_DIRECTOR_SYSTEM_PROMPT (indirectly via fetch body)', () => {
    it('contains aviation/FTD terminology in the system message sent to the LLM', async () => {
      let capturedBody: Record<string, unknown> | null = null;

      const originalFetch = globalThis.fetch;
      globalThis.fetch = jest.fn().mockImplementation(async (_url: string, init?: RequestInit) => {
        capturedBody = JSON.parse(init?.body as string);
        // Return a valid but minimal LLM response
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    accepted: true,
                    score: 90,
                    feedback: 'Good readback.',
                    expectedReadback: 'test',
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      });

      try {
        await evaluateReadbackWithLocalAI(
          offlineConfig,
          'Climb and maintain flight level 350',
          'Climbing flight level 350, TEST101',
        );

        expect(capturedBody).not.toBeNull();
        const messages = capturedBody!.messages as Array<{ role: string; content: string }>;
        const systemMessage = messages.find(m => m.role === 'system');
        expect(systemMessage).toBeDefined();

        const prompt = systemMessage!.content.toLowerCase();
        // Must contain key aviation/FTD terminology
        expect(prompt).toContain('flight test director');
        expect(prompt).toContain('telemetry');
        expect(prompt).toContain('readback');
        expect(prompt).toContain('callsign');
        expect(prompt).toContain('squawk');
        expect(prompt).toContain('altitude');
        expect(prompt).toContain('knock it off');
        expect(prompt).toContain('envelope expansion');
        expect(prompt).toContain('bingo fuel');
      } finally {
        globalThis.fetch = originalFetch;
      }
    });
  });

  // -----------------------------------------------------------------------
  // evaluateReadbackWithLocalAI — fallback (offline) scoring
  // -----------------------------------------------------------------------
  describe('evaluateReadbackWithLocalAI (offline fallback)', () => {
    it('perfect readback should score >= 85', async () => {
      const atc = 'TEST101 climb and maintain 10000 heading 270 squawk 4521';
      const pilot = 'climb and maintain 10000 heading 270 squawk 4521 TEST101';
      const result = await evaluateOffline(atc, pilot);

      expect(result.score).toBeGreaterThanOrEqual(85);
      expect(result.accepted).toBe(true);
    });

    it('completely wrong readback should score < 30', async () => {
      const atc = 'TEST101 descend and maintain 5000 heading 180 squawk 3201';
      const pilot = 'hello world this is unrelated text about cooking';
      const result = await evaluateOffline(atc, pilot);

      expect(result.score).toBeLessThan(30);
      expect(result.accepted).toBe(false);
    });

    it('partial readback (missing numbers) should score between 30-70', async () => {
      const atc = 'TEST101 climb and maintain 10000 heading 270 squawk 4521';
      // Pilot omits altitude and squawk numbers
      const pilot = 'climb and maintain heading TEST101';
      const result = await evaluateOffline(atc, pilot);

      expect(result.score).toBeGreaterThanOrEqual(30);
      expect(result.score).toBeLessThanOrEqual(70);
    });

    it('empty pilot readback should score 0', async () => {
      const atc = 'TEST101 runway 25L cleared for takeoff';
      const pilot = '';
      const result = await evaluateOffline(atc, pilot);

      expect(result.score).toBe(0);
      expect(result.accepted).toBe(false);
      expect(result.feedback.toLowerCase()).toContain('no transmission');
    });

    it('whitespace-only pilot readback should score 0', async () => {
      const atc = 'TEST101 contact approach 124.5';
      const pilot = '   \t\n  ';
      const result = await evaluateOffline(atc, pilot);

      expect(result.score).toBe(0);
      expect(result.accepted).toBe(false);
    });

    it('case-insensitive matching should work', async () => {
      const atc = 'TEST101 CLIMB AND MAINTAIN 10000 HEADING 270 SQUAWK 4521';
      const pilot = 'test101 climb and maintain 10000 heading 270 squawk 4521';
      const result = await evaluateOffline(atc, pilot);

      expect(result.score).toBeGreaterThanOrEqual(85);
      expect(result.accepted).toBe(true);
    });

    it('mixed-case readback scores same as lowercase', async () => {
      const atc = 'TEST101 climb and maintain 10000 heading 270';

      const pilotLower = 'test101 climb and maintain 10000 heading 270';
      const pilotMixed = 'Test101 Climb And Maintain 10000 Heading 270';

      const resultLower = await evaluateOffline(atc, pilotLower);
      const resultMixed = await evaluateOffline(atc, pilotMixed);

      expect(resultLower.score).toBe(resultMixed.score);
    });

    it('returns expectedReadback matching the ATC instruction', async () => {
      const atc = 'TEST101 cleared ILS runway 25L approach';
      const pilot = 'cleared ILS 25L';
      const result = await evaluateOffline(atc, pilot);

      expect(result.expectedReadback).toBe(atc);
    });

    it('feedback mentions missing critical terms when applicable', async () => {
      const atc = 'TEST101 squawk 7245 and maintain altitude 5000';
      // Pilot omits 'squawk' and 'altitude'
      const pilot = 'TEST101 7245 5000';
      const result = await evaluateOffline(atc, pilot);

      expect(result.feedback.toLowerCase()).toMatch(/missing/);
    });

    it('score is clamped between 0 and 100', async () => {
      // Even extreme cases should stay in range
      const resultBad = await evaluateOffline(
        'squawk 7700 heading 360 altitude 40000 runway 09L cleared contact approach frequency 124.5',
        'uhh',
      );
      expect(resultBad.score).toBeGreaterThanOrEqual(0);
      expect(resultBad.score).toBeLessThanOrEqual(100);

      const resultGood = await evaluateOffline('test', 'test');
      expect(resultGood.score).toBeGreaterThanOrEqual(0);
      expect(resultGood.score).toBeLessThanOrEqual(100);
    });

    it('accepted threshold is at score >= 60', async () => {
      // Build an instruction/readback that should land near the threshold
      const atc = 'TEST101 maintain heading 090';
      const pilotPartial = 'maintain heading TEST101';
      const result = await evaluateOffline(atc, pilotPartial);

      if (result.score >= 60) {
        expect(result.accepted).toBe(true);
      } else {
        expect(result.accepted).toBe(false);
      }
    });
  });

  // -----------------------------------------------------------------------
  // evaluateReadbackWithLocalAI — LLM path (mocked success)
  // -----------------------------------------------------------------------
  describe('evaluateReadbackWithLocalAI (LLM success path)', () => {
    it('parses valid LLM JSON response correctly', async () => {
      const originalFetch = globalThis.fetch;
      globalThis.fetch = jest.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    accepted: true,
                    score: 92,
                    feedback: 'Excellent readback.',
                    expectedReadback: 'climb and maintain FL350 TEST101',
                    nextInstruction: 'Contact center on 134.5',
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

      try {
        const result = await evaluateReadbackWithLocalAI(
          offlineConfig,
          'Climb and maintain FL350',
          'Climbing FL350 TEST101',
        );

        expect(result.accepted).toBe(true);
        expect(result.score).toBe(92);
        expect(result.feedback).toBe('Excellent readback.');
        expect(result.expectedReadback).toBe('climb and maintain FL350 TEST101');
        expect(result.nextInstruction).toBe('Contact center on 134.5');
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it('clamps score to 0-100 from LLM response', async () => {
      const originalFetch = globalThis.fetch;
      globalThis.fetch = jest.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    accepted: true,
                    score: 150, // out of range
                    feedback: 'Overcalculated.',
                    expectedReadback: 'test',
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

      try {
        const result = await evaluateReadbackWithLocalAI(offlineConfig, 'test', 'test');
        expect(result.score).toBe(100);
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it('falls back on non-JSON LLM response', async () => {
      const originalFetch = globalThis.fetch;
      globalThis.fetch = jest.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            choices: [{ message: { content: 'This is NOT valid JSON at all.' } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

      try {
        const result = await evaluateReadbackWithLocalAI(
          offlineConfig,
          'TEST101 descend and maintain 3000',
          '',
        );
        // Falls back → empty readback → score 0
        expect(result.score).toBe(0);
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it('falls back on HTTP error status', async () => {
      const originalFetch = globalThis.fetch;
      globalThis.fetch = jest.fn().mockResolvedValue(
        new Response('Internal Server Error', { status: 500 }),
      );

      try {
        const result = await evaluateReadbackWithLocalAI(
          offlineConfig,
          'TEST101 hold short runway 25L',
          'hold short 25L TEST101',
        );
        // Should get a valid FTDEvaluation from fallback
        expect(typeof result.score).toBe('number');
        expect(typeof result.feedback).toBe('string');
        expect(typeof result.accepted).toBe('boolean');
      } finally {
        globalThis.fetch = originalFetch;
      }
    });
  });

  // -----------------------------------------------------------------------
  // generateFTDInstruction
  // -----------------------------------------------------------------------
  describe('generateFTDInstruction', () => {
    it('returns a default instruction on network failure', async () => {
      const originalFetch = globalThis.fetch;
      globalThis.fetch = jest.fn().mockRejectedValue(new Error('Network error'));

      try {
        const result = await generateFTDInstruction(
          offlineConfig,
          [{ role: 'atc', text: 'Initial instruction' }],
        );
        expect(typeof result).toBe('string');
        expect(result.length).toBeGreaterThan(0);
        expect(result).toContain('TEST101');
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it('returns a default instruction on HTTP error', async () => {
      const originalFetch = globalThis.fetch;
      globalThis.fetch = jest.fn().mockResolvedValue(
        new Response('Bad Request', { status: 400 }),
      );

      try {
        const result = await generateFTDInstruction(
          { ...offlineConfig, callsign: 'EAGLE7' },
          [{ role: 'pilot', text: 'Eagle 7 ready' }],
        );
        expect(result).toContain('EAGLE7');
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it('returns LLM-generated instruction on success', async () => {
      const originalFetch = globalThis.fetch;
      globalThis.fetch = jest.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            choices: [{ message: { content: 'TEST101, Telemetry Base, proceed direct KEDW.' } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

      try {
        const result = await generateFTDInstruction(offlineConfig, []);
        expect(result).toBe('TEST101, Telemetry Base, proceed direct KEDW.');
      } finally {
        globalThis.fetch = originalFetch;
      }
    });
  });

  // -----------------------------------------------------------------------
  // checkLocalAIHealth
  // -----------------------------------------------------------------------
  describe('checkLocalAIHealth', () => {
    it('returns offline status on network error', async () => {
      const originalFetch = globalThis.fetch;
      globalThis.fetch = jest.fn().mockRejectedValue(new Error('ECONNREFUSED'));

      try {
        const result = await checkLocalAIHealth('http://localhost:99999/v1');
        expect(result.online).toBe(false);
        expect(result.models).toEqual([]);
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it('detects openai-compatible server', async () => {
      const originalFetch = globalThis.fetch;
      globalThis.fetch = jest.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            data: [{ id: 'llama3:8b-instruct' }, { id: 'mistral:7b' }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

      try {
        const result = await checkLocalAIHealth('http://localhost:11434/v1');
        expect(result.online).toBe(true);
        expect(result.serverType).toBe('openai-compatible');
        expect(result.models).toContain('llama3:8b-instruct');
        expect(result.models).toContain('mistral:7b');
      } finally {
        globalThis.fetch = originalFetch;
      }
    });
  });
});
