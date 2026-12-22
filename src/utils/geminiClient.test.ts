import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDirectGeminiPayload,
  buildGenerateContentPayload,
  buildModelStreamUrl,
  parseGenerateContentSseFrame,
  parseInteractionSseFrame,
  resolveClientGeminiKey,
  streamDirectGeminiResponse,
} from './geminiClient';
import {
  CLIENT_PRIMARY_MODEL,
  PITCH_MODEL,
  buildInteractionInput,
  sanitizeHistory,
} from './pitchPrompt';

test('resolveClientGeminiKey rejects empty, short, and placeholder values', () => {
  assert.equal(resolveClientGeminiKey(undefined), null);
  assert.equal(resolveClientGeminiKey(''), null);
  assert.equal(resolveClientGeminiKey('   '), null);
  assert.equal(resolveClientGeminiKey('MY_GEMINI_API_KEY'), null);
  assert.equal(resolveClientGeminiKey('YOUR_GEMINI_API_KEY'), null);
  assert.equal(resolveClientGeminiKey('short'), null);
  assert.equal(
    resolveClientGeminiKey('  AIzaSyRealLookingTestKey12345  '),
    'AIzaSyRealLookingTestKey12345'
  );
});

test('buildGenerateContentPayload targets gemini-2.5-flash with history and Egyptian Arabic WhatsApp CTA prompt', () => {
  assert.equal(CLIENT_PRIMARY_MODEL, 'gemini-2.5-flash');
  assert.match(buildModelStreamUrl(), /models\/gemini-2\.5-flash:streamGenerateContent\?alt=sse$/);

  const payload = buildGenerateContentPayload({
    question: 'طب أقسم الميزانية دي إزاي؟',
    lang: 'ar',
    history: [
      { role: 'user', text: 'عندي عيادة أسنان في الرياض وميزانيتي 12 ألف ريال' },
      { role: 'assistant', text: 'ابدأ بحملات واتساب على إنستغرام وسناب.' },
    ],
  });

  assert.match(payload.system_instruction.parts[0].text, /باللهجة المصرية/);
  assert.match(payload.system_instruction.parts[0].text, /\+201021252183/);
  assert.equal(payload.contents.length, 3);
  assert.deepEqual(payload.contents[0], {
    role: 'user',
    parts: [{ text: 'عندي عيادة أسنان في الرياض وميزانيتي 12 ألف ريال' }],
  });
  assert.deepEqual(payload.contents[1], {
    role: 'model',
    parts: [{ text: 'ابدأ بحملات واتساب على إنستغرام وسناب.' }],
  });
  assert.deepEqual(payload.contents[2], {
    role: 'user',
    parts: [{ text: 'طب أقسم الميزانية دي إزاي؟' }],
  });
});

test('buildDirectGeminiPayload sends full conversation history for Interactions API failover', () => {
  const payload = buildDirectGeminiPayload({
    question: 'طب أقسم الميزانية دي إزاي؟',
    lang: 'ar',
    history: [{ role: 'user', text: 'عندي مطعم في المعادي' }],
  });

  assert.equal(payload.model, PITCH_MODEL);
  assert.equal(payload.stream, true);
  assert.equal(payload.store, false);
  assert.equal(payload.input.length, 2);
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

test('parseGenerateContentSseFrame extracts text and ignores thought parts', () => {
  const textFrame =
    'data: {"candidates":[{"content":{"parts":[{"thought":true,"text":"secret"},{"text":"ابدأ بحملات واتساب"}]}}]}';
  assert.deepEqual(parseGenerateContentSseFrame(textFrame), { delta: 'ابدأ بحملات واتساب' });

  const errorFrame = 'data: {"error":{"message":"Invalid key"}}';
  assert.deepEqual(parseGenerateContentSseFrame(errorFrame), { error: 'Invalid key' });
});

test('parseInteractionSseFrame extracts text deltas and completion events cleanly', () => {
  const textFrame =
    'event: step.delta\ndata: {"event_type":"step.delta","delta":{"type":"text","text":"أهلاً بك"}}';
  assert.deepEqual(parseInteractionSseFrame(textFrame), { delta: 'أهلاً بك' });

  const completedFrame =
    'event: interaction.completed\ndata: {"event_type":"interaction.completed"}';
  assert.deepEqual(parseInteractionSseFrame(completedFrame), { done: true });
});

test('streamDirectGeminiResponse calls gemini-2.5-flash first and streams chunks', async () => {
  const requestedUrls: string[] = [];
  let capturedHeaders: Record<string, string> = {};
  const chunks: string[] = [];

  const ssePayload = [
    'data: {"candidates":[{"content":{"parts":[{"text":"ابدأ بحملة "}]}}]}\n\n',
    'data: {"candidates":[{"content":{"parts":[{"text":"واتساب على ميتا."}]}}]}\n\n',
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

  const mockFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    requestedUrls.push(String(url));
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

  assert.equal(requestedUrls.length, 1);
  assert.match(requestedUrls[0], /models\/gemini-2\.5-flash:streamGenerateContent\?alt=sse/);
  assert.equal(capturedHeaders['x-goog-api-key'], 'AIzaSyTestKey123456789');
  assert.equal(final, 'ابدأ بحملة واتساب على ميتا.');
  assert.deepEqual(chunks, ['ابدأ بحملة ', 'ابدأ بحملة واتساب على ميتا.']);
});

test('streamDirectGeminiResponse seamlessly fails over on 404 to gemini-3.5-flash-lite', async () => {
  const requestedUrls: string[] = [];
  const encoder = new TextEncoder();

  const mockFetch = (async (url: string | URL | Request) => {
    const urlStr = String(url);
    requestedUrls.push(urlStr);

    if (urlStr.includes('gemini-2.5-flash')) {
      return new Response(JSON.stringify({ error: { code: 404, message: 'Not available to new users' } }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode(
            'event: step.delta\ndata: {"event_type":"step.delta","delta":{"type":"text","text":"رد سريع ومخصص لبراندك."}}\n\n'
          )
        );
        controller.enqueue(
          encoder.encode('event: interaction.completed\ndata: {"event_type":"interaction.completed"}\n\n')
        );
        controller.close();
      },
    });

    return new Response(body, {
      status: 200,
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
    });
  }) as typeof fetch;

  const final = await streamDirectGeminiResponse({
    apiKey: 'AIzaSyNewUserKey123456',
    question: 'عندي عيادة تجميل في القاهرة',
    lang: 'ar',
    history: [],
    fetchImpl: mockFetch,
  });

  assert.equal(requestedUrls.length, 2);
  assert.match(requestedUrls[0], /gemini-2\.5-flash/);
  assert.match(requestedUrls[1], /\/v1beta\/interactions\?alt=sse/);
  assert.equal(final, 'رد سريع ومخصص لبراندك.');
});

test('streamDirectGeminiResponse throws on HTTP 403 so caller uses safe static fallback', async () => {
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
