import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Loader2, MessageSquareText, Send, X } from 'lucide-react';
import type { Lang } from '../data/content';
import { PITCH_FAQ_ITEMS } from '../data/interactiveContent';
import {
  buildWhatsAppUrl,
  getContextualWhatsAppMessage,
  matchPitchAssistantAnswer,
} from '../utils/conversion';
import { playMicroSound } from '../utils/sound';
import { WhatsAppIcon } from './Icons';

interface PitchAssistantProps {
  lang: Lang;
  open: boolean;
  onClose: () => void;
}

interface ConversationTurn {
  role: 'user' | 'assistant';
  text: string;
}

const LIVE_API_TIMEOUT_MS = 3500;

export const PitchAssistant: React.FC<PitchAssistantProps> = ({ lang, open, onClose }) => {
  const [selectedFaqId, setSelectedFaqId] = useState<string | null>(PITCH_FAQ_ITEMS[0].id);
  const [activeQuestion, setActiveQuestion] = useState<string>(PITCH_FAQ_ITEMS[0].question[lang]);
  const [activeAnswer, setActiveAnswer] = useState<string>(PITCH_FAQ_ITEMS[0].answer[lang]);
  const [customInput, setCustomInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<ConversationTurn[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (selectedFaqId) {
      const preset = PITCH_FAQ_ITEMS.find((item) => item.id === selectedFaqId);
      if (preset) {
        setActiveQuestion(preset.question[lang]);
        setActiveAnswer(preset.answer[lang]);
      }
    }
  }, [lang, selectedFaqId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  /**
   * Hybrid Q&A router:
   * 1. Attempts live Gemini AI via /api/pitch (strict JSON content-type check + timeout).
   * 2. Seamlessly falls back to deterministic bilingual knowledge engine on GitHub Pages
   *    (404/HTML) or offline environments — zero error banners ever shown to visitors.
   */
  const askHybridAssistant = async (
    questionText: string,
    mode: 'preset' | 'custom',
    presetId?: string
  ) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const preset = presetId ? PITCH_FAQ_ITEMS.find((item) => item.id === presetId) : undefined;

    setSelectedFaqId(presetId ?? null);
    setActiveQuestion(trimmed);
    setActiveAnswer('');
    setIsLoading(true);
    playMicroSound(mode === 'preset' ? 'filter' : 'open');

    const timeoutId = window.setTimeout(() => controller.abort(), LIVE_API_TIMEOUT_MS);

    try {
      const response = await fetch('/api/pitch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          question: trimmed,
          lang,
          history: history.slice(-4),
        }),
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type') ?? '';
      if (!response.ok || !contentType.includes('application/json')) {
        throw new Error('Static fallback');
      }

      const data = (await response.json()) as { answer?: string; error?: string };
      const finalAnswer = (data.answer ?? '').trim();

      if (!finalAnswer || data.error) {
        throw new Error('Static fallback');
      }

      if (abortRef.current !== controller) return;

      setActiveAnswer(finalAnswer);
      setHistory((prev) => [
        ...prev.slice(-4),
        { role: 'user', text: trimmed },
        { role: 'assistant', text: finalAnswer },
      ]);
    } catch {
      // Only ignore if a newer user query explicitly replaced this controller
      if (abortRef.current !== controller) return;

      const fallbackAnswer = preset
        ? preset.answer[lang]
        : matchPitchAssistantAnswer(trimmed, lang).answer;

      setActiveAnswer(fallbackAnswer);
      setHistory((prev) => [
        ...prev.slice(-4),
        { role: 'user', text: trimmed },
        { role: 'assistant', text: fallbackAnswer },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      if (abortRef.current === controller) {
        setIsLoading(false);
      }
    }
  };

  const handleSelectFaq = (id: string) => {
    const preset = PITCH_FAQ_ITEMS.find((item) => item.id === id);
    if (!preset) return;
    void askHybridAssistant(preset.question[lang], 'preset', id);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed || isLoading) return;
    setCustomInput('');
    void askHybridAssistant(trimmed, 'custom');
  };

  const whatsAppUrl = buildWhatsAppUrl(
    getContextualWhatsAppMessage(lang, {
      source: 'pitch',
      customDetail: activeQuestion,
    })
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label={lang === 'ar' ? 'مساعد الأعمال السريع' : 'Quick Pitch Assistant'}
          data-testid="pitch-assistant-panel"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto mb-3 w-[calc(100vw-2rem)] max-w-[400px] rounded-2xl bg-[#18191C] border border-white/[0.12] shadow-2xl shadow-black/80 overflow-hidden overscroll-contain"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#111214] border-b border-white/[0.06] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <MessageSquareText className="w-4 h-4 text-[#FF3B9A]" aria-hidden="true" />
              <span className="text-sm font-extrabold text-[#F5F5F7]">
                {lang === 'ar' ? 'مساعد الأعمال السريع' : 'Smart Business Pitch'}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'ar' ? 'إغلاق المساعد' : 'Close assistant'}
              className="w-8 h-8 rounded-lg hover:bg-white/[0.06] text-[#9CA3AF] hover:text-[#F5F5F7] grid place-items-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3.5 max-h-[68vh] overflow-y-auto overscroll-contain">
            {/* Quick Business Question Chips */}
            <div className="flex flex-wrap gap-1.5">
              {PITCH_FAQ_ITEMS.map((item) => {
                const selected = item.id === selectedFaqId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectFaq(item.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all text-start cursor-pointer ${
                      selected
                        ? 'bg-brand-gradient text-white shadow-sm shadow-[#F20089]/25'
                        : 'bg-[#111214] border border-white/[0.08] text-[#D4D8E0] hover:border-[#FF3B9A]/60'
                    }`}
                  >
                    {item.question[lang]}
                  </button>
                );
              })}
            </div>

            {/* Instant Hybrid Answer Card (Never shows broken API errors on GitHub Pages) */}
            <div
              data-testid="pitch-answer-box"
              aria-live="polite"
              className="rounded-xl bg-[#111214] border border-white/[0.08] p-3.5 space-y-2 min-h-[88px]"
            >
              <p className="text-xs font-bold text-[#FF3B9A]">{activeQuestion}</p>

              {isLoading && !activeAnswer ? (
                <div className="flex items-center gap-2 text-xs sm:text-sm text-[#9CA3AF] py-1">
                  <Loader2 className="w-4 h-4 animate-spin text-[#FF3B9A]" aria-hidden="true" />
                  <span>{lang === 'ar' ? 'جاري تجهيز الإجابة...' : 'Preparing answer...'}</span>
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-[#E5E7EB] leading-relaxed whitespace-pre-line">
                  {activeAnswer}
                </p>
              )}
            </div>

            {/* Ask Any Custom Question */}
            <form onSubmit={handleCustomSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                maxLength={400}
                placeholder={
                  lang === 'ar'
                    ? 'اسأل أي سؤال عن مشروعك أو ميزانيتك...'
                    : 'Ask anything about your campaign or budget...'
                }
                className="flex-1 h-10 px-3 rounded-lg bg-[#111214] border border-white/[0.08] focus:border-[#FF3B9A] text-xs sm:text-sm text-[#F5F5F7] placeholder:text-[#737A87] outline-none"
              />
              <button
                type="submit"
                disabled={isLoading || !customInput.trim()}
                aria-label={lang === 'ar' ? 'إرسال السؤال' : 'Submit question'}
                className="w-10 h-10 rounded-lg bg-[#111214] border border-white/[0.1] hover:border-[#FF3B9A] disabled:opacity-45 text-[#FF3B9A] grid place-items-center shrink-0 cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>

            {/* Direct Contextual WhatsApp Close */}
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="magnetic"
              onClick={() => playMicroSound('open')}
              className="w-full h-11 px-4 rounded-xl bg-brand-gradient hover:brightness-110 text-white font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#F20089]/25"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>{lang === 'ar' ? 'كمّل النقاش على واتساب' : 'Continue on WhatsApp'}</span>
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
