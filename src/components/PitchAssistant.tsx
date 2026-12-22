import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, Loader2, MessageSquareText, Send, Sparkles, X } from 'lucide-react';
import type { Lang } from '../data/content';
import { PITCH_FAQ_ITEMS } from '../data/interactiveContent';
import { buildWhatsAppUrl, getContextualWhatsAppMessage } from '../utils/conversion';
import { playMicroSound } from '../utils/sound';
import { WhatsAppIcon } from './Icons';

interface PitchAssistantProps {
  lang: Lang;
}

interface ConversationTurn {
  role: 'user' | 'assistant';
  text: string;
}

export const PitchAssistant: React.FC<PitchAssistantProps> = ({ lang }) => {
  const [open, setOpen] = useState(false);
  const [selectedFaqId, setSelectedFaqId] = useState<string | null>(PITCH_FAQ_ITEMS[0].id);
  const [activeQuestion, setActiveQuestion] = useState<string>(PITCH_FAQ_ITEMS[0].question[lang]);
  const [activeAnswer, setActiveAnswer] = useState<string>(PITCH_FAQ_ITEMS[0].answer[lang]);
  const [customInput, setCustomInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<ConversationTurn[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const prefersReducedMotion = useReducedMotion();

  // Keep default preset synced when user switches AR <-> EN before asking custom AI questions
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
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const askAiAssistant = async (questionText: string, mode: 'preset' | 'custom', presetId?: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setSelectedFaqId(presetId ?? null);
    setActiveQuestion(trimmed);
    setActiveAnswer('');
    setErrorMsg(null);
    setIsLoading(true);

    playMicroSound(mode === 'preset' ? 'filter' : 'open');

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

      const data = (await response.json().catch(() => ({}))) as {
        answer?: string;
        error?: string;
      };

      if (!response.ok || data.error) {
        throw new Error(
          data.error ||
            (lang === 'ar'
              ? 'تعذر الاتصال بالمساعد حالياً. جرّب مرة أخرى أو تواصل واتساب.'
              : 'Unable to reach the assistant right now. Please retry or message on WhatsApp.')
        );
      }

      const finalAnswer = (data.answer ?? '').trim();
      if (!finalAnswer) {
        throw new Error(
          lang === 'ar'
            ? 'لم يتم استلام إجابة واضحة. جرّب مرة أخرى.'
            : 'No clear response returned. Please try again.'
        );
      }

      setActiveAnswer(finalAnswer);
      setHistory((prev) => [
        ...prev.slice(-4),
        { role: 'user', text: trimmed },
        { role: 'assistant', text: finalAnswer },
      ]);
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      const msg =
        err instanceof Error
          ? err.message
          : lang === 'ar'
            ? 'حدث خطأ أثناء الاتصال بالمساعد.'
            : 'An error occurred while contacting the assistant.';
      setErrorMsg(msg);
    } finally {
      if (abortRef.current === controller) {
        setIsLoading(false);
      }
    }
  };

  const handleSelectFaq = (id: string) => {
    const preset = PITCH_FAQ_ITEMS.find((item) => item.id === id);
    if (!preset) return;
    void askAiAssistant(preset.question[lang], 'preset', id);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed || isLoading) return;
    setCustomInput('');
    void askAiAssistant(trimmed, 'custom');
  };

  const whatsAppUrl = buildWhatsAppUrl(
    getContextualWhatsAppMessage(lang, {
      source: 'pitch',
      customDetail: activeQuestion,
    })
  );

  return (
    <div className="fixed bottom-5 start-5 z-40">
      {/* Compact Trigger Button */}
      <button
        type="button"
        data-testid="pitch-assistant-trigger"
        onClick={() => {
          setOpen((prev) => !prev);
          playMicroSound('open');
        }}
        aria-expanded={open}
        aria-label={lang === 'ar' ? 'مساعد البيزنس الذكي' : 'Smart Business Pitch Assistant'}
        className="h-12 px-4 rounded-full bg-[#18191C]/95 backdrop-blur-md border border-white/[0.12] hover:border-[#FF3B9A] text-[#F5F5F7] shadow-xl shadow-black/60 inline-flex items-center gap-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
      >
        <Sparkles className="w-4 h-4 text-[#FF3B9A] shrink-0" aria-hidden="true" />
        <span>{lang === 'ar' ? 'اسألني سريعاً' : 'Quick Pitch'}</span>
      </button>

      {/* Compact AI-Powered Pitch Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={lang === 'ar' ? 'مساعد البيزنس الذكي' : 'Quick Pitch Assistant'}
            data-testid="pitch-assistant-panel"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-15 start-0 w-[calc(100vw-2.5rem)] max-w-[388px] rounded-2xl bg-[#18191C] border border-white/[0.12] shadow-2xl shadow-black/80 overflow-hidden overscroll-contain"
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
                onClick={() => setOpen(false)}
                aria-label={lang === 'ar' ? 'إغلاق المساعد' : 'Close assistant'}
                className="w-8 h-8 rounded-lg hover:bg-white/[0.06] text-[#9CA3AF] hover:text-[#F5F5F7] grid place-items-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3.5 max-h-[72vh] overflow-y-auto overscroll-contain">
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

              {/* Crisp Streaming Answer Card */}
              <div
                data-testid="pitch-answer-box"
                aria-live="polite"
                className="rounded-xl bg-[#111214] border border-white/[0.08] p-3.5 space-y-2 min-h-[86px]"
              >
                <p className="text-xs font-bold text-[#FF3B9A]">{activeQuestion}</p>

                {errorMsg ? (
                  <div className="flex items-start gap-2 text-xs sm:text-sm text-[#FCA5A5] leading-relaxed">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <p>{errorMsg}</p>
                  </div>
                ) : isLoading && !activeAnswer ? (
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-[#9CA3AF] py-1">
                    <Loader2 className="w-4 h-4 animate-spin text-[#FF3B9A]" aria-hidden="true" />
                    <span>{lang === 'ar' ? 'جاري تجهيز الإجابة...' : 'Preparing answer...'}</span>
                  </div>
                ) : (
                  <p className="text-xs sm:text-sm text-[#E5E7EB] leading-relaxed whitespace-pre-line">
                    {activeAnswer}
                    {isLoading && (
                      <span
                        aria-hidden="true"
                        className="inline-block w-1.5 h-3.5 ms-1 bg-[#FF3B9A] align-middle animate-pulse"
                      />
                    )}
                  </p>
                )}
              </div>

              {/* Ask Any Custom Question (Powered by Live Server AI) */}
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
                <span>
                  {lang === 'ar' ? 'كمّل النقاش على واتساب' : 'Continue on WhatsApp'}
                </span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
