import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowDownRight,
  GraduationCap,
  Loader2,
  MessageSquareText,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import type { Lang } from '../data/content';
import { PITCH_FAQ_ITEMS } from '../data/interactiveContent';
import {
  buildQuickQualificationWhatsAppMessage,
  buildWhatsAppUrl,
  getContextualWhatsAppMessage,
  isDiplomaIntent,
  matchPitchAssistantAnswer,
  type QuickTrackId,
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
  showDiplomaJump?: boolean;
}

const LIVE_STREAM_TIMEOUT_MS = 45_000;

const BRAND_MARKET_OPTIONS = {
  ar: ['مصر', 'السعودية', 'الخليج (GCC)'],
  en: ['Egypt', 'Saudi Arabia', 'GCC'],
} as const;

const BRAND_BUDGET_OPTIONS = {
  ar: ['15–40 ألف ج.م', '40–100 ألف ج.م', '+100 ألف ج.م / $1,500+'],
  en: ['EGP 15K–40K', 'EGP 40K–100K', 'EGP 100K+ / $1.5K+'],
} as const;

const EVENT_TYPE_OPTIONS = {
  ar: ['قمة / مؤتمر', 'حفل تكريم', 'معرض توظيف', 'فعالية براند'],
  en: ['Summit / Conference', 'Award Ceremony', 'Career Expo', 'Brand Activation'],
} as const;

const EVENT_SCALE_OPTIONS = {
  ar: ['حتى 500 حضور', '500 – 2,000 حضور', '+2,000 حضور'],
  en: ['Up to 500 guests', '500 – 2,000 guests', '2,000+ guests'],
} as const;

const DIPLOMA_QUICK_PROMPTS = [
  {
    id: 'diploma-offer',
    ar: 'تفاصيل الدبلومة وخصم الـ 50%؟',
    en: 'Diploma details & 50% offer?',
  },
  {
    id: 'diploma-deposit',
    ar: 'هل مبلغ الـ 1,000 جنيه جدية الحجز بيرجع؟',
    en: 'Is the EGP 1,000 deposit refundable?',
  },
  {
    id: 'diploma-interview',
    ar: 'إزاي المقابلة الشخصية مع إسلام بتتم؟',
    en: 'How does the personal interview work?',
  },
] as const;

export const PitchAssistant: React.FC<PitchAssistantProps> = ({ lang, open, onClose }) => {
  const isAr = lang === 'ar';
  const [activeTrack, setActiveTrack] = useState<QuickTrackId>('brand');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [lastTopic, setLastTopic] = useState<string>('');
  const [showDiplomaJumpFooter, setShowDiplomaJumpFooter] = useState(false);

  // Fast lead qualification selectors (Brands & Events)
  const [brandMarketIdx, setBrandMarketIdx] = useState(0);
  const [brandBudgetIdx, setBrandBudgetIdx] = useState(1);
  const [eventTypeIdx, setEventTypeIdx] = useState(0);
  const [eventScaleIdx, setEventScaleIdx] = useState(1);
  const [quickNote, setQuickNote] = useState('');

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

  const handleJumpToDiplomaForm = () => {
    playMicroSound('open');
    onClose();
    window.setTimeout(() => {
      const target =
        document.getElementById('diploma-form') ?? document.getElementById('diploma');
      if (target) {
        target.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
      try {
        const url = new URL(window.location.href);
        url.hash = '#diploma';
        window.history.replaceState(null, '', url.toString());
      } catch {
        // Ignore history restrictions
      }
    }, 90);
  };

  /**
   * Hybrid Live Gemini Assistant (GitHub Pages + Express Server):
   * - On static GitHub Pages builds where VITE_GEMINI_API_KEY is injected at build time,
   *   streams directly from Gemini 2.5 Flash with full conversation history.
   * - On full-stack environments without VITE_GEMINI_API_KEY, streams from server-side /api/pitch.
   * - Falls back cleanly to deterministic local answers (including Diploma, 40+ brands & HICMIS)
   *   when no key is available or when the static-host API call fails.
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
    const matchedLocal = matchPitchAssistantAnswer(trimmed, lang);
    const staticFallbackReply = preset ? preset.answer[lang] : matchedLocal.answer;
    const diplomaRelated =
      activeTrack === 'diploma' ||
      preset?.track === 'diploma' ||
      Boolean(matchedLocal.suggestDiplomaCta) ||
      isDiplomaIntent(trimmed);

    if (diplomaRelated) {
      setShowDiplomaJumpFooter(true);
    }

    const historySnapshot = messages
      .filter((m) => !m.isError && m.text.trim().length > 0)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setLastTopic(trimmed);
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: 'user', text: trimmed },
      { id: assistantMsgId, role: 'assistant', text: '', showDiplomaJump: diplomaRelated },
    ]);
    setIsStreaming(true);
    playMicroSound(presetId ? 'filter' : 'open');

    const timeoutId = window.setTimeout(() => controller.abort(), LIVE_STREAM_TIMEOUT_MS);

    const updateAssistantMsg = (text: string, isError = false) => {
      const mentionsDiploma = diplomaRelated || isDiplomaIntent(text);
      if (mentionsDiploma) {
        setShowDiplomaJumpFooter(true);
      }
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId ? { ...m, text, isError, showDiplomaJump: mentionsDiploma } : m
        )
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
          updateAssistantMsg(staticFallbackReply, false);
        }
        return;
      }

      // Handle non-streaming JSON response or real server API error
      if (contentType.includes('application/json')) {
        const data = (await response.json()) as { answer?: string; error?: string };
        if (!response.ok || data.error) {
          updateAssistantMsg(staticFallbackReply, false);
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
          : staticFallbackReply,
        isAbort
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
    setShowDiplomaJumpFooter(activeTrack === 'diploma');
    playMicroSound('tap');
    inputRef.current?.focus();
  };

  const handleSelectTrack = (track: QuickTrackId) => {
    setActiveTrack(track);
    if (track === 'diploma') {
      setShowDiplomaJumpFooter(true);
    }
    playMicroSound('filter');
  };

  const quickWhatsAppMessage =
    messages.length === 0 && (activeTrack === 'brand' || activeTrack === 'events')
      ? buildQuickQualificationWhatsAppMessage(lang, {
          track: activeTrack,
          primaryOption:
            activeTrack === 'brand'
              ? BRAND_MARKET_OPTIONS[lang][brandMarketIdx]
              : EVENT_TYPE_OPTIONS[lang][eventTypeIdx],
          secondaryOption:
            activeTrack === 'brand'
              ? BRAND_BUDGET_OPTIONS[lang][brandBudgetIdx]
              : EVENT_SCALE_OPTIONS[lang][eventScaleIdx],
          note: quickNote,
        })
      : getContextualWhatsAppMessage(lang, {
          source: activeTrack === 'events' ? 'events' : 'pitch',
          customDetail: lastTopic || undefined,
        });

  const whatsAppUrl = buildWhatsAppUrl(quickWhatsAppMessage);

  const visibleStarters =
    activeTrack === 'events'
      ? PITCH_FAQ_ITEMS.filter((i) => i.track === 'events' || i.id === 'launch-speed')
      : PITCH_FAQ_ITEMS.filter((i) => i.track === 'brand' || i.id === 'diploma-offer');

  const shouldShowDiplomaAction = activeTrack === 'diploma' || showDiplomaJumpFooter;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label={isAr ? 'مساعد إسلام الاستراتيجي' : 'Islam’s Strategic AI Assistant'}
          data-testid="pitch-assistant-panel"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto mb-3 w-[calc(100vw-2rem)] max-w-[440px] rounded-2xl bg-[#18191C] border border-white/[0.12] shadow-2xl shadow-black/85 overflow-hidden overscroll-contain flex flex-col"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-[#111214] border-b border-white/[0.06] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <MessageSquareText className="w-4 h-4 text-[#FF3B9A] shrink-0" aria-hidden="true" />
              <span className="text-sm font-extrabold text-[#F5F5F7] truncate">
                {isAr ? 'مساعد إسلام الاستراتيجي' : 'Islam’s AI Strategist'}
              </span>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetChat}
                  aria-label={isAr ? 'محادثة جديدة' : 'New conversation'}
                  className="h-8 px-2 rounded-lg hover:bg-white/[0.06] text-[#9CA3AF] hover:text-[#F5F5F7] inline-flex items-center gap-1 text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label={isAr ? 'إغلاق المساعد' : 'Close assistant'}
                className="w-8 h-8 rounded-lg hover:bg-white/[0.06] text-[#9CA3AF] hover:text-[#F5F5F7] grid place-items-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3-Track Quick Intent Switcher (Segmented Hairline Bar — Zero Pill Clutter) */}
          <div
            role="tablist"
            aria-label={isAr ? 'اختر مسار الاستفسار' : 'Select inquiry track'}
            className="grid grid-cols-3 bg-[#111214]/90 border-b border-white/[0.06] text-xs font-bold shrink-0"
          >
            {(
              [
                { id: 'brand', ar: 'براندات وإعلانات', en: 'Brands & Ads' },
                { id: 'events', ar: 'تشغيل فعاليات', en: 'Event Ops' },
                { id: 'diploma', ar: 'الدبلومة (50%)', en: 'Diploma (50%)' },
              ] as const
            ).map((tab) => {
              const selected = activeTrack === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  data-testid={`pitch-track-${tab.id}`}
                  aria-selected={selected}
                  onClick={() => handleSelectTrack(tab.id)}
                  className={`py-2.5 px-2 text-center transition-colors border-b-2 cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'border-[#FF3B9A] text-[#F5F5F7] bg-white/[0.03]'
                      : 'border-transparent text-[#9CA3AF] hover:text-[#E5E7EB]'
                  }`}
                >
                  {tab[lang]}
                </button>
              );
            })}
          </div>

          {/* Conversation & Quick Qualification Scroll Area */}
          <div
            data-testid="pitch-answer-box"
            aria-live="polite"
            className="p-4 space-y-3 max-h-[50vh] min-h-[220px] overflow-y-auto overscroll-contain"
          >
            {messages.length === 0 ? (
              activeTrack === 'diploma' ? (
                /* Diploma Track Quick Brief & Direct Prompts */
                <div className="space-y-3" data-testid="pitch-diploma-track-view">
                  <div className="rounded-xl bg-[#111214] border border-[#FF3B9A]/30 p-3.5 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#FF9E1B]">
                      <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isAr
                          ? 'دبلومة تسويق السوشيال ميديا — عملية 75%'
                          : 'Social Media Marketing Diploma — 75% Hands-On'}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#E5E7EB] leading-relaxed">
                      {isAr
                        ? 'أوفلاين بالكامل (~3 شهور · حد أقصى 20 طالبًا). عرض الإطلاق 4,000 ج.م بدل 8,000 حتى 10 يناير 2027 على 4 دفعات، وجدية الحجز 1,000 ج.م تُخصم من السعر وتُرد كاملة لو ما اتقبلتش في المقابلة الشخصية مع إسلام.'
                        : '100% offline (~3 months · max 20 seats). Launch offer: EGP 4,000 instead of EGP 8,000 until Jan 10, 2027 in 4 installments. EGP 1,000 deposit counts as 1st installment & is 100% refundable if not accepted.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {DIPLOMA_QUICK_PROMPTS.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() =>
                          void sendQuestion(q[lang], q.id === 'diploma-offer' ? 'diploma-offer' : undefined)
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-[#111214] border border-white/[0.08] hover:border-[#FF3B9A]/70 text-xs font-bold text-[#D4D8E0] hover:text-white transition-colors text-start cursor-pointer"
                      >
                        {q[lang]}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* Fast Lead Qualifier for Brands & Event Ops + Starter Questions */
                <div className="space-y-3" data-testid={`pitch-qualifier-${activeTrack}`}>
                  <div className="rounded-xl bg-[#111214] border border-white/[0.08] p-3.5 space-y-3">
                    <p className="text-xs font-extrabold text-[#F5F5F7]">
                      {activeTrack === 'brand'
                        ? isAr
                          ? 'تأهيل سريع لبراندك (تجهيز رسالة واتساب في 10 ثواني):'
                          : 'Fast Brand Brief (ready-to-send WhatsApp plan in 10s):'
                        : isAr
                          ? 'تأهيل سريع لتشغيل فعاليتك (Eventocity & Partner Ops):'
                          : 'Fast Event Operations Brief (Nationwide Ground Ops):'}
                    </p>

                    <div className="space-y-2">
                      <span className="block text-[11px] font-bold text-[#9CA3AF]">
                        {activeTrack === 'brand'
                          ? isAr
                            ? '1. السوق المستهدف'
                            : '1. Target Market'
                          : isAr
                            ? '1. نوع الفعالية'
                            : '1. Event Format'}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(activeTrack === 'brand'
                          ? BRAND_MARKET_OPTIONS[lang]
                          : EVENT_TYPE_OPTIONS[lang]
                        ).map((opt, idx) => {
                          const active =
                            activeTrack === 'brand'
                              ? brandMarketIdx === idx
                              : eventTypeIdx === idx;
                          return (
                            <button
                              key={opt}
                              type="button"
                              aria-pressed={active}
                              onClick={() => {
                                if (activeTrack === 'brand') setBrandMarketIdx(idx);
                                else setEventTypeIdx(idx);
                                playMicroSound('tap');
                              }}
                              className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#FF3B9A]/15 border-[#FF3B9A] text-white'
                                  : 'bg-[#18191C] border-white/[0.08] text-[#9CA3AF] hover:text-[#F5F5F7]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-[11px] font-bold text-[#9CA3AF]">
                        {activeTrack === 'brand'
                          ? isAr
                            ? '2. الميزانية الشهرية التقريبية'
                            : '2. Estimated Monthly Ad Spend'
                          : isAr
                            ? '2. حجم الحضور المتوقع'
                            : '2. Expected Attendance'}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(activeTrack === 'brand'
                          ? BRAND_BUDGET_OPTIONS[lang]
                          : EVENT_SCALE_OPTIONS[lang]
                        ).map((opt, idx) => {
                          const active =
                            activeTrack === 'brand'
                              ? brandBudgetIdx === idx
                              : eventScaleIdx === idx;
                          return (
                            <button
                              key={opt}
                              type="button"
                              aria-pressed={active}
                              onClick={() => {
                                if (activeTrack === 'brand') setBrandBudgetIdx(idx);
                                else setEventScaleIdx(idx);
                                playMicroSound('tap');
                              }}
                              className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#FF3B9A]/15 border-[#FF3B9A] text-white'
                                  : 'bg-[#18191C] border-white/[0.08] text-[#9CA3AF] hover:text-[#F5F5F7]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <input
                      type="text"
                      value={quickNote}
                      onChange={(e) => setQuickNote(e.target.value)}
                      maxLength={140}
                      placeholder={
                        activeTrack === 'brand'
                          ? isAr
                            ? 'اختياري: اسم البراند أو مجالك (مثال: ملابس، مطعم، عيادة)...'
                            : 'Optional: Brand name or niche (e.g. F&B, clinic, fashion)...'
                          : isAr
                            ? 'اختياري: المدينة أو موعد الفعالية التقريبي...'
                            : 'Optional: City or tentative event month...'
                      }
                      className="w-full h-9 px-3 rounded-lg bg-[#18191C] border border-white/[0.08] focus:border-[#FF3B9A] text-xs text-[#F5F5F7] placeholder:text-[#737A87] outline-none"
                    />
                  </div>

                  {/* Quick FAQ Starters */}
                  <div className="flex flex-wrap gap-1.5">
                    {visibleStarters.map((item) => (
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
              )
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
                            <span>{isAr ? 'جاري التحليل والرد...' : 'Thinking...'}</span>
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

          {/* Input Bar + Direct Diploma Form Jump CTA + Tailored WhatsApp Handoff */}
          <div className="p-3.5 pt-2.5 bg-[#111214]/60 border-t border-white/[0.06] space-y-2 shrink-0">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                maxLength={500}
                placeholder={
                  activeTrack === 'diploma'
                    ? isAr
                      ? 'اسأل أي سؤال عن الدبلومة أو المقابلة...'
                      : 'Ask anything about the Diploma or interview...'
                    : isAr
                      ? 'اكتب سؤالك عن نشاطك، الميزانية، أو الدبلومة...'
                      : 'Ask about your brand, event, or Diploma...'
                }
                className="flex-1 h-10 px-3 rounded-lg bg-[#111214] border border-white/[0.1] focus:border-[#FF3B9A] text-xs sm:text-sm text-[#F5F5F7] placeholder:text-[#737A87] outline-none"
              />
              <button
                type="submit"
                disabled={isStreaming || !customInput.trim()}
                aria-label={isAr ? 'إرسال السؤال' : 'Submit question'}
                className="w-10 h-10 rounded-lg bg-[#111214] border border-white/[0.1] hover:border-[#FF3B9A] disabled:opacity-45 text-[#FF3B9A] grid place-items-center shrink-0 cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                {isStreaming ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>

            {shouldShowDiplomaAction && (
              <button
                type="button"
                data-testid="pitch-diploma-jump-btn"
                onClick={handleJumpToDiplomaForm}
                className="w-full h-10 px-4 rounded-xl bg-[#18191C] border border-[#FF3B9A]/70 hover:bg-[#FF3B9A]/15 text-[#F5F5F7] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <GraduationCap className="w-4 h-4 text-[#FF9E1B] shrink-0" aria-hidden="true" />
                <span>
                  {isAr
                    ? 'قدّم للدبلومة الآن — انتقل لفورم التقديم'
                    : 'Apply for Diploma — Jump to Form'}
                </span>
                {isAr ? (
                  <ArrowDownLeft className="w-4 h-4 text-[#FF3B9A] shrink-0" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 text-[#FF3B9A] shrink-0" aria-hidden="true" />
                )}
              </button>
            )}

            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="pitch-whatsapp-cta"
              data-cursor="magnetic"
              onClick={() => playMicroSound('open')}
              className="w-full h-10 px-4 rounded-xl bg-brand-gradient hover:brightness-110 text-white font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all shadow-md shadow-[#F20089]/25"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>
                {messages.length === 0 && activeTrack === 'brand'
                  ? isAr
                    ? 'أرسل تأهيل براندك لإسلام على واتساب'
                    : 'Send Your Brand Brief on WhatsApp'
                  : messages.length === 0 && activeTrack === 'events'
                    ? isAr
                      ? 'أرسل تفاصيل فعاليتك على واتساب'
                      : 'Send Your Event Brief on WhatsApp'
                    : isAr
                      ? 'كمّل النقاش مع إسلام على واتساب'
                      : 'Continue with Islam on WhatsApp'}
              </span>
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
