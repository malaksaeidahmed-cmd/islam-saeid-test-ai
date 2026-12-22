import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDirectGeminiPayload,
  parseInteractionSseFrame,
  resolveClientGeminiKey,
  streamDirectGeminiResponse,
} from './geminiClient';
import { PITCH_MODEL, buildInteractionInput, sanitizeHistory } from './pitchPrompt';

test('resolveClientGeminiKey rejects empty, short, and placeholder values', () => {
  assert.equal(resolveClientGeminiKey(undefined), null);
  assert.equal(resolveClientGeminiKey(''), null);
  assert.equal(resolveClientGeminiKey('   '), null);
  assert.equal(resolveClientGeminiKey('MY_GEMINI_API_KEY'), null);
  assert.equal(resolveClientGeminiKey('YOUR_GEMINI_API_KEY'), null);
  assert.equal(resolveClientGeminiKey('short'), null);
  assert.equal(resolveClientGeminiKey('  AIzaSyRealLookingTestKey12345  '), 'AIzaSyRealLookingTestKey12345');
});

test('buildDirectGeminiPayload sends full conversation history and Egyptian Arabic system prompt', () => {
  const payload = buildDirectGeminiPayload({
    question: 'طب أقسم الميزانية دي إزاي؟',
    lang: 'ar',
    history: [
      { role: 'user', text: 'عندي عيادة أسنان في الرياض وميزانيتي 12 ألف ريال' },
      { role: 'assistant', text: 'ابدأ بحملات واتساب على إنستغرام وسناب.' },
    ],
  });

  assert.equal(payload.model, PITCH_MODEL);
  assert.equal(payload.stream, true);
  assert.equal(payload.store, false);
  assert.match(payload.system_instruction, /باللهجة المصرية/);
  assert.match(payload.system_instruction, /Islam Saeid/);
  assert.equal(payload.input.length, 3);
  assert.deepEqual(payload.input[0], {
    type: 'user_input',
    content: [{ type: 'text', text: 'عندي عيادة أسنان في الرياض وميزانيتي 12 ألف ريال' }],
  });
  assert.deepEqual(payload.input[1], {
    type: 'model_output',
    content: [{ type: 'text', text: 'ابدأ بحملات واتساب على إنستغرام وسناب.' }],
  });
  assert.deepEqual(payload.input[2], {
    type: 'user_input',
    content: [{ type: 'text', text: 'طب أقسم الميزانية دي إزاي؟' }],
  });
});

test('sanitizeHistory keeps only valid roles and caps to 8 turns', () => {
  const raw = Array.from({ length: 12 }, (_, i) => ({
    role: i % 2 === 0 ? 'user' : 'assistant',
    text: `msg-${i}`,
  }));
  const cleaned = sanitizeHistory(raw);
  assert.equal(cleaned.length, 8);
  assert.equal(cleaned[0].text, 'msg-4');
  assert.equal(cleaned[7].text, 'msg-11');

  const input = buildInteractionInput('new q', cleaned);
  assert.equal(input.length, 9);
  assert.equal(input[8].content[0].text, 'new q');
});

test('parseInteractionSseFrame extracts text deltas and completion events cleanly', () => {
  const textFrame =
    'event: step.delta\ndata: {"event_type":"step.delta","delta":{"type":"text","text":"أهلاً بك"}}';
  assert.deepEqual(parseInteractionSseFrame(textFrame), { delta: 'أهلاً بك' });

  const thoughtFrame =
    'event: step.delta\ndata: {"event_type":"step.delta","delta":{"type":"thought","thought":"internal"}}';
  assert.deepEqual(parseInteractionSseFrame(thoughtFrame), {});

  const completedFrame =
    'event: interaction.completed\ndata: {"event_type":"interaction.completed"}';
  assert.deepEqual(parseInteractionSseFrame(completedFrame), { done: true });

  const errorFrame = 'data: {"error":{"message":"Quota exceeded"}}';
  assert.deepEqual(parseInteractionSseFrame(errorFrame), { error: 'Quota exceeded' });
});

test('streamDirectGeminiResponse streams chunks and passes x-goog-api-key header', async () => {
  let capturedHeaders: Record<string, string> = {};
  const chunks: string[] = [];

  const ssePayload = [
    'event: step.delta\ndata: {"event_type":"step.delta","delta":{"type":"text","text":"ابدأ بحملة "}}\n\n',
    'event: step.delta\ndata: {"event_type":"step.delta","delta":{"type":"text","text":"واتساب على ميتا."}}\n\n',
    'event: interaction.completed\ndata: {"event_type":"interaction.completed"}\n\n',
  ];

  const encoder = new TextEncoder();
  const body = new ReadableStream({
    start(controller) {
      for (const part of ssePayload) {
        controller.enqueue(encoder.encode(part));
      }
      controller.close();
    },
  });

  const mockFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
    return new Response(body, {
      status: 200,
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
    });
  }) as typeof fetch;

  const final = await streamDirectGeminiResponse({
    apiKey: 'AIzaSyTestKey123456789',
    question: 'عندي متجر ملابس في مصر',
    lang: 'ar',
    history: [],
    onDelta: (acc) => chunks.push(acc),
    fetchImpl: mockFetch,
  });

  assert.equal(capturedHeaders['x-goog-api-key'], 'AIzaSyTestKey123456789');
  assert.equal(final, 'ابدأ بحملة واتساب على ميتا.');
  assert.deepEqual(chunks, ['ابدأ بحملة ', 'ابدأ بحملة واتساب على ميتا.']);
});

test('streamDirectGeminiResponse throws on non-200 API response so caller can fall back', async () => {
  const mockFetch = (async () =>
    new Response(JSON.stringify({ error: { message: 'API key not valid' } }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;

  await assert.rejects(
    () =>
      streamDirectGeminiResponse({
        apiKey: 'AIzaSyInvalidKey123456',
        question: 'test',
        lang: 'en',
        history: [],
        fetchImpl: mockFetch,
      }),
    /Gemini API HTTP 403/
  );
});
