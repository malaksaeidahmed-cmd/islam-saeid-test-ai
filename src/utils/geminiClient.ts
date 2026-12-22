import {
  CLIENT_PRIMARY_MODEL,
  PITCH_MODEL,
  buildGenerateContentTurns,
  buildInteractionInput,
  buildSystemInstruction,
  sanitizeHistory,
  type ChatHistoryTurn,
  type PromptLang,
} from './pitchPrompt';

export const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

export function buildModelStreamUrl(model: string = CLIENT_PRIMARY_MODEL): string {
  return `${GEMINI_API_BASE}/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`;
}

export const GEMINI_INTERACTIONS_SSE_URL = `${GEMINI_API_BASE}/interactions?alt=sse`;

const PLACEHOLDER_KEYS = new Set([
  'MY_GEMINI_API_KEY',
  'YOUR_GEMINI_API_KEY',
  'GEMINI_API_KEY',
  'VITE_GEMINI_API_KEY',
]);

/**
 * Resolves a usable Vite browser API key or returns null when missing/placeholder.
 */
export function resolveClientGeminiKey(rawKey?: string | null): string | null {
  if (typeof rawKey !== 'string') return null;
  const trimmed = rawKey.trim();
  if (!trimmed || trimmed.length < 10 || PLACEHOLDER_KEYS.has(trimmed.toUpperCase())) {
    return null;
  }
  return trimmed;
}

export interface DirectGeminiPayloadOptions {
  question: string;
  lang: PromptLang;
  history: ChatHistoryTurn[];
  model?: string;
}

/**
 * Standard Gemini generateContent / streamGenerateContent request body (used with gemini-2.5-flash).
 */
export function buildGenerateContentPayload({
  question,
  lang,
  history,
}: Omit<DirectGeminiPayloadOptions, 'model'>) {
  const safeHistory = sanitizeHistory(history);
  return {
    system_instruction: {
      parts: [{ text: buildSystemInstruction(lang) }],
    },
    contents: buildGenerateContentTurns(question, safeHistory),
    generationConfig: {
      maxOutputTokens: 320,
      thinkingConfig: {
        thinkingBudget: 0,
      },
    },
  };
}

/**
 * Gemini Interactions API request body (used as automatic 404 failover on newer keys with gemini-3.5-flash-lite).
 */
export function buildDirectGeminiPayload({
  question,
  lang,
  history,
  model = PITCH_MODEL,
}: DirectGeminiPayloadOptions) {
  const safeHistory = sanitizeHistory(history);
  return {
    model,
    system_instruction: buildSystemInstruction(lang),
    input: buildInteractionInput(question, safeHistory),
    generation_config: {
      thinking_level: 'minimal',
      max_output_tokens: 280,
    },
    stream: true,
    store: false,
  };
}

export interface ParsedSseFrame {
  delta?: string;
  done?: boolean;
  error?: string;
}

export function parseGenerateContentSseFrame(frame: string): ParsedSseFrame {
  const dataLines = frame
    .split(/\r?\n/)
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).trim());

  if (dataLines.length === 0) return {};

  const rawJson = dataLines.join('\n');
  if (!rawJson || rawJson === '[DONE]') return { done: true };

  try {
    const parsed = JSON.parse(rawJson) as {
      error?: { message?: string } | string;
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string; thought?: boolean }>;
        };
        finishReason?: string;
      }>;
    };

    if (parsed.error) {
      const msg =
        typeof parsed.error === 'string'
          ? parsed.error
          : parsed.error.message || 'Gemini stream error';
      return { error: msg };
    }

    const parts = parsed.candidates?.[0]?.content?.parts ?? [];
    const delta = parts
      .filter((part) => !part.thought && typeof part.text === 'string')
      .map((part) => part.text as string)
      .join('');

    if (delta) {
      return { delta };
    }

    return {};
  } catch {
    return {};
  }
}

export function parseInteractionSseFrame(frame: string): ParsedSseFrame {
  const dataLines = frame
    .split(/\r?\n/)
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).trim());

  if (dataLines.length === 0) return {};

  const rawJson = dataLines.join('\n');
  if (!rawJson || rawJson === '[DONE]') return { done: true };

  try {
    const parsed = JSON.parse(rawJson) as {
      event_type?: string;
      delta?: { type?: string; text?: string };
      error?: { message?: string } | string;
    };

    if (parsed.error) {
      const msg =
        typeof parsed.error === 'string'
          ? parsed.error
          : parsed.error.message || 'Gemini stream error';
      return { error: msg };
    }

    if (
      parsed.event_type === 'step.delta' &&
      parsed.delta?.type === 'text' &&
      typeof parsed.delta.text === 'string' &&
      parsed.delta.text.length > 0
    ) {
      return { delta: parsed.delta.text };
    }

    if (parsed.event_type === 'interaction.completed') {
      return { done: true };
    }

    return {};
  } catch {
    return {};
  }
}

async function readSseStream(
  response: Response,
  parser: (frame: string) => ParsedSseFrame,
  onDelta?: (accumulatedText: string) => void
): Promise<string> {
  if (!response.body) {
    throw new Error('Gemini SSE response missing stream body');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let accumulated = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split(/\r?\n\r?\n/);
    buffer = frames.pop() ?? '';

    for (const frame of frames) {
      const parsed = parser(frame);
      if (parsed.error) {
        throw new Error(parsed.error);
      }
      if (parsed.delta) {
        accumulated += parsed.delta;
        onDelta?.(accumulated);
      }
      if (parsed.done) {
        const finalText = accumulated.trim();
        if (finalText) return finalText;
      }
    }
  }

  if (buffer.trim()) {
    const parsed = parser(buffer);
    if (parsed.delta) {
      accumulated += parsed.delta;
      onDelta?.(accumulated);
    }
  }

  const finalText = accumulated.trim();
  if (!finalText) {
    throw new Error('Gemini stream returned empty text');
  }
  return finalText;
}

export interface StreamDirectGeminiOptions {
  apiKey: string;
  question: string;
  lang: PromptLang;
  history: ChatHistoryTurn[];
  signal?: AbortSignal;
  onDelta?: (accumulatedText: string) => void;
  fetchImpl?: typeof fetch;
  model?: string;
}

/**
 * Calls the Gemini API directly from static hosting (GitHub Pages) using VITE_GEMINI_API_KEY:
 * 1. Primary: `gemini-2.5-flash` via `:streamGenerateContent?alt=sse` with full conversation history.
 * 2. Automatic 404 resilience: if the user's API key is a newer key where `gemini-2.5-flash`
 *    returns HTTP 404, seamlessly retries with `gemini-3.5-flash-lite` on `/v1beta/interactions?alt=sse`.
 */
export async function streamDirectGeminiResponse({
  apiKey,
  question,
  lang,
  history,
  signal,
  onDelta,
  fetchImpl = fetch,
  model = CLIENT_PRIMARY_MODEL,
}: StreamDirectGeminiOptions): Promise<string> {
  const primaryPayload = buildGenerateContentPayload({ question, lang, history });

  const primaryRes = await fetchImpl(buildModelStreamUrl(model), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream, application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(primaryPayload),
    signal,
  });

  if (primaryRes.ok) {
    const contentType = (primaryRes.headers.get('content-type') ?? '').toLowerCase();
    if (contentType.includes('text/event-stream') && primaryRes.body) {
      return readSseStream(primaryRes, parseGenerateContentSseFrame, onDelta);
    }

    const json = (await primaryRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string; thought?: boolean }> };
      }>;
    };
    const text = (json.candidates?.[0]?.content?.parts ?? [])
      .filter((p) => !p.thought && typeof p.text === 'string')
      .map((p) => p.text as string)
      .join('')
      .trim();

    if (!text) {
      throw new Error('Gemini primary JSON response returned empty text');
    }
    onDelta?.(text);
    return text;
  }

  // If gemini-2.5-flash returns 404 (newer Google AI Studio keys), seamlessly retry with gemini-3.5-flash-lite
  if (primaryRes.status === 404 && model !== PITCH_MODEL) {
    const fallbackPayload = buildDirectGeminiPayload({
      question,
      lang,
      history,
      model: PITCH_MODEL,
    });

    const fallbackRes = await fetchImpl(GEMINI_INTERACTIONS_SSE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream, application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(fallbackPayload),
      signal,
    });

    if (!fallbackRes.ok) {
      const errText = await fallbackRes.text().catch(() => '');
      throw new Error(
        `Gemini API HTTP ${fallbackRes.status}${errText ? `: ${errText.slice(0, 160)}` : ''}`
      );
    }

    const fbContentType = (fallbackRes.headers.get('content-type') ?? '').toLowerCase();
    if (fbContentType.includes('text/event-stream') && fallbackRes.body) {
      return readSseStream(fallbackRes, parseInteractionSseFrame, onDelta);
    }

    const fbJson = (await fallbackRes.json()) as {
      output_text?: string;
      outputs?: Array<{ type?: string; text?: string }>;
    };
    const fbText =
      (typeof fbJson.output_text === 'string' && fbJson.output_text.trim()) ||
      fbJson.outputs
        ?.filter((o) => o.type === 'text' && typeof o.text === 'string')
        .map((o) => o.text)
        .join('')
        .trim() ||
      '';

    if (!fbText) {
      throw new Error('Gemini fallback JSON response returned empty text');
    }
    onDelta?.(fbText);
    return fbText;
  }

  const errText = await primaryRes.text().catch(() => '');
  throw new Error(
    `Gemini API HTTP ${primaryRes.status}${errText ? `: ${errText.slice(0, 160)}` : ''}`
  );
}
