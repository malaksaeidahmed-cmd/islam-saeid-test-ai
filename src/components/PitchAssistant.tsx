import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Loader2,
  MessageSquareText,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import type { Lang } from '../data/content';
import { PITCH_FAQ_ITEMS } from '../data/interactiveContent';
import {
  buildWhatsAppUrl,
  getContextualWhatsAppMessage,
  matchPitchAssistantAnswer,
} from '../utils/conversion';
import {
  resolveClientGeminiKey,
  streamDirectGeminiResponse,
} from '../utils/geminiClient';
import { playMicroSound } from '../utils/sound';
import { WhatsAppIcon } from './Icons';

interface PitchAssistantProps {
  lang: Lang;
  open: boolean;
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

const LIVE_STREAM_TIMEOUT_MS = 45_000;

export const PitchAssistant: React.FC<PitchAssistantProps> = ({ lang, open, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [lastTopic, setLastTopic] = useState<string>('');
  const abortRef = useRef<AbortController | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    }
  }, [messages, open]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  /**
   * Hybrid Live Gemini Assistant (GitHub Pages + Express Server):
   * - On static GitHub Pages builds where VITE_GEMINI_API_KEY is injected at build time,
   *   streams directly from the Gemini Interactions API with full conversation history.
   * - On full-stack environments without VITE_GEMINI_API_KEY, streams from server-side /api/pitch.
   * - Falls back cleanly to deterministic local answers only when no key is available
   *   or when the static-host API call fails.
   */
  const sendQuestion = async (questionText: string, presetId?: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isStreaming) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const userMsgId = `u-${Date.now()}`;
    const assistantMsgId = `a-${Date.now() + 1}`;
    const preset = presetId ? PITCH_FAQ_ITEMS.find((item) => item.id === presetId) : undefined;
    const staticFallbackReply = preset
      ? preset.answer[lang]
      : matchPitchAssistantAnswer(trimmed, lang).answer;

    const historySnapshot = messages
      .filter((m) => !m.isError && m.text.trim().length > 0)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setLastTopic(trimmed);
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: 'user', text: trimmed },
      { id: assistantMsgId, role: 'assistant', text: '' },
    ]);
    setIsStreaming(true);
    playMicroSound(presetId ? 'filter' : 'open');

    const timeoutId = window.setTimeout(() => controller.abort(), LIVE_STREAM_TIMEOUT_MS);

    const updateAssistantMsg = (text: string, isError = false) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantMsgId ? { ...m, text, isError } : m))
      );
    };

    const clientApiKey = resolveClientGeminiKey(
      import.meta.env.VITE_GEMINI_API_KEY as string | undefined
    );

    try {
      // Path 1: Static GitHub Pages build with VITE_GEMINI_API_KEY configured
      if (clientApiKey) {
        try {
          await streamDirectGeminiResponse({
            apiKey: clientApiKey,
            question: trimmed,
            lang,
            history: historySnapshot,
            signal: controller.signal,
            onDelta: (accumulated) => updateAssistantMsg(accumulated, false),
          });
          return;
        } catch (directErr) {
          if (abortRef.current !== controller) return;
          console.warn('[PitchAssistant] Direct Gemini call failed, using safe fallback:', directErr);
          updateAssistantMsg(staticFallbackReply, false);
          return;
        }
      }

      // Path 2: Full-stack server endpoint (/api/pitch) using server-side GEMINI_API_KEY
      const response = await fetch('/api/pitch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream, application/json',
        },
        body: JSON.stringify({
          question: trimmed,
          lang,
          stream: true,
          history: historySnapshot,
        }),
        signal: controller.signal,
      });

      const contentType = (response.headers.get('content-type') ?? '').toLowerCase();

      // Detect static hosting (e.g., GitHub Pages returning 404/405 HTML when VITE_GEMINI_API_KEY is unset)
      const isStaticHostingUnavailable =
        (response.status === 404 || response.status === 405) &&
        !contentType.includes('application/json') &&
        !contentType.includes('text/event-stream');

      if (isStaticHostingUnavailable) {
        updateAssistantMsg(staticFallbackReply, false);
        return;
      }

      // Handle real SSE streaming from Express /api/pitch
      if (response.ok && contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split('\n\n');
          buffer = frames.pop() ?? '';

          for (const frame of frames) {
            const line = frame
              .split('\n')
              .find((l) => l.startsWith('data: '));
            if (!line) continue;

            try {
              const payload = JSON.parse(line.slice(6)) as {
                delta?: string;
                error?: string;
                done?: boolean;
              };

              if (payload.error) {
                updateAssistantMsg(payload.error, true);
                return;
              }
              if (payload.delta) {
                accumulated += payload.delta;
                updateAssistantMsg(accumulated, false);
              }
            } catch {
              // Ignore malformed partial SSE frames
            }
          }
        }

        if (!accumulated.trim()) {
          updateAssistantMsg(
            lang === 'ar'
              ? 'لم يتم استلام إجابة واضحة. جرّب إعادة المحاولة.'
              : 'No response was received. Please try again.',
            true
          );
        }
        return;
      }

      // Handle non-streaming JSON response or real server API error
      if (contentType.includes('application/json')) {
        const data = (await response.json()) as { answer?: string; error?: string };
        if (!response.ok || data.error) {
          updateAssistantMsg(
            data.error ||
              (lang === 'ar'
                ? 'تعذر الاتصال بالمساعد الذكي حالياً. جرّب مرة أخرى.'
                : 'Could not reach the AI assistant right now. Please try again.'),
            true
          );
          return;
        }
        const answer = (data.answer ?? '').trim();
        if (answer) {
          updateAssistantMsg(answer, false);
          return;
        }
      }

      // Non-JSON / unexpected static proxy response -> static fallback
      updateAssistantMsg(staticFallbackReply, false);
    } catch (err) {
      if (abortRef.current !== controller) return;
      const isAbort = (err as { name?: string })?.name === 'AbortError';
      updateAssistantMsg(
        isAbort
          ? lang === 'ar'
            ? 'انتهى وقت الاستجابة. جرّب إرسال سؤالك مرة أخرى أو تواصل واتساب.'
            : 'Response timed out. Please retry or reach out on WhatsApp.'
          : lang === 'ar'
            ? 'تعذر الاتصال حالياً. تأكد من الإنترنت وجرّب مرة أخرى أو تواصل واتساب.'
            : 'Connection error. Please retry or continue on WhatsApp.',
        true
      );
    } finally {
      window.clearTimeout(timeoutId);
      if (abortRef.current === controller) {
        setIsStreaming(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed || isStreaming) return;
    setCustomInput('');
    void sendQuestion(trimmed);
  };

  const handleResetChat = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
    setMessages([]);
    setLastTopic('');
    playMicroSound('tap');
    inputRef.current?.focus();
  };

  const whatsAppUrl = buildWhatsAppUrl(
    getContextualWhatsAppMessage(lang, {
      source: 'pitch',
      customDetail: lastTopic || undefined,
    })
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label={lang === 'ar' ? 'مساعد الأعمال الذكي' : 'Smart Business AI Assistant'}
          data-testid="pitch-assistant-panel"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto mb-3 w-[calc(100vw-2rem)] max-w-[430px] rounded-2xl bg-[#18191C] border border-white/[0.12] shadow-2xl shadow-black/85 overflow-hidden overscroll-contain flex flex-col"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-[#111214] border-b border-white/[0.06] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <MessageSquareText className="w-4 h-4 text-[#FF3B9A] shrink-0" aria-hidden="true" />
              <span className="text-sm font-extrabold text-[#F5F5F7] truncate">
                {lang === 'ar' ? 'مساعد إسلام الاستراتيجي' : 'Islam’s AI Strategist'}
              </span>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetChat}
                  aria-label={lang === 'ar' ? 'محادثة جديدة' : 'New conversation'}
                  className="h-8 px-2 rounded-lg hover:bg-white/[0.06] text-[#9CA3AF] hover:text-[#F5F5F7] inline-flex items-center gap-1 text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label={lang === 'ar' ? 'إغلاق المساعد' : 'Close assistant'}
                className="w-8 h-8 rounded-lg hover:bg-white/[0.06] text-[#9CA3AF] hover:text-[#F5F5F7] grid place-items-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Conversation Scroll Area */}
          <div
            data-testid="pitch-answer-box"
            aria-live="polite"
            className="p-4 space-y-3 max-h-[54vh] min-h-[210px] overflow-y-auto overscroll-contain"
          >
            {/* Welcome Greeting & Starter Chips */}
            {messages.length === 0 ? (
              <div className="space-y-3">
                <div className="rounded-xl bg-[#111214] border border-white/[0.08] p-3.5">
                  <p className="text-xs sm:text-sm text-[#E5E7EB] leading-relaxed">
                    {lang === 'ar'
                      ? 'أهلاً بك! اسألني أي سؤال عن مشروعك، ميزانيتك الإعلانية، المنصة الأنسب لنشاطك في مصر أو الخليج، أو تفاصيل شغل إسلام — وهجاوبك بخطة واضحة ومباشرة.'
                      : 'Welcome! Ask me anything about your brand, ad budget, best channel mix for Egypt or the GCC, or Islam’s past campaign results for tailored advice.'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {PITCH_FAQ_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => void sendQuestion(item.question[lang], item.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#111214] border border-white/[0.08] hover:border-[#FF3B9A]/70 text-xs font-bold text-[#D4D8E0] hover:text-white transition-colors text-start cursor-pointer"
                    >
                      {item.question[lang]}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const isEmptyStreaming =
                    !isUser && !msg.text && isStreaming && msg.id === messages[messages.length - 1]?.id;

                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                          isUser
                            ? 'bg-brand-gradient text-white font-bold shadow-sm shadow-[#F20089]/20'
                            : msg.isError
                              ? 'bg-[#111214] border border-red-400/40 text-[#FCA5A5]'
                              : 'bg-[#111214] border border-white/[0.08] text-[#E5E7EB]'
                        }`}
                      >
                        {isEmptyStreaming ? (
                          <span className="inline-flex items-center gap-2 text-[#9CA3AF]">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF3B9A]" />
                            <span>{lang === 'ar' ? 'جاري التحليل والرد...' : 'Thinking...'}</span>
                          </span>
                        ) : msg.isError ? (
                          <span className="flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{msg.text}</span>
                          </span>
                        ) : (
                          msg.text
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={scrollEndRef} />
              </div>
            )}
          </div>

          {/* Input Bar + Direct WhatsApp Handoff */}
          <div className="p-3.5 pt-2.5 bg-[#111214]/60 border-t border-white/[0.06] space-y-2.5 shrink-0">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                maxLength={500}
                placeholder={
                  lang === 'ar'
                    ? 'اكتب تفاصيل نشاطك أو سؤالك هنا...'
                    : 'Describe your brand, niche, or budget...'
                }
                className="flex-1 h-10 px-3 rounded-lg bg-[#111214] border border-white/[0.1] focus:border-[#FF3B9A] text-xs sm:text-sm text-[#F5F5F7] placeholder:text-[#737A87] outline-none"
              />
              <button
                type="submit"
                disabled={isStreaming || !customInput.trim()}
                aria-label={lang === 'ar' ? 'إرسال السؤال' : 'Submit question'}
                className="w-10 h-10 rounded-lg bg-[#111214] border border-white/[0.1] hover:border-[#FF3B9A] disabled:opacity-45 text-[#FF3B9A] grid place-items-center shrink-0 cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                {isStreaming ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>

            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="magnetic"
              onClick={() => playMicroSound('open')}
              className="w-full h-10 px-4 rounded-xl bg-brand-gradient hover:brightness-110 text-white font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all shadow-md shadow-[#F20089]/25"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>{lang === 'ar' ? 'كمّل النقاش مع إسلام على واتساب' : 'Continue with Islam on WhatsApp'}</span>
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
