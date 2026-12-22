import {
  PITCH_MODEL,
  buildInteractionInput,
  buildSystemInstruction,
  sanitizeHistory,
  type ChatHistoryTurn,
  type PromptLang,
} from './pitchPrompt';

export const GEMINI_INTERACTIONS_SSE_URL =
  'https://generativelanguage.googleapis.com/v1beta/interactions?alt=sse';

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
 * Calls the Gemini Interactions API directly from static hosting (GitHub Pages)
 * using the build-time VITE_GEMINI_API_KEY secret.
 */
export async function streamDirectGeminiResponse({
  apiKey,
  question,
  lang,
  history,
  signal,
  onDelta,
  fetchImpl = fetch,
  model = PITCH_MODEL,
}: StreamDirectGeminiOptions): Promise<string> {
  const payload = buildDirectGeminiPayload({ question, lang, history, model });

  const response = await fetchImpl(GEMINI_INTERACTIONS_SSE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream, application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Gemini API HTTP ${response.status}${errText ? `: ${errText.slice(0, 160)}` : ''}`);
  }

  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();

  // Handle streaming SSE response
  if (contentType.includes('text/event-stream') && response.body) {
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
        const parsed = parseInteractionSseFrame(frame);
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
      const parsed = parseInteractionSseFrame(buffer);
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

  // Fallback JSON response parsing if not streamed
  const json = (await response.json()) as {
    output_text?: string;
    outputs?: Array<{ type?: string; text?: string }>;
  };
  const directText =
    (typeof json.output_text === 'string' && json.output_text.trim()) ||
    json.outputs
      ?.filter((o) => o.type === 'text' && typeof o.text === 'string')
      .map((o) => o.text)
      .join('')
      .trim() ||
    '';

  if (!directText) {
    throw new Error('Gemini JSON response returned empty text');
  }
  onDelta?.(directText);
  return directText;
}
