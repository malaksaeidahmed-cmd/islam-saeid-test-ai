import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Link2, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  UI_COPY,
  type Lang,
  type WorkItem,
} from '../data/content';
import { getWorkDeepDive } from '../data/interactiveContent';
import { computeSwipeDelta, formatEditorialIndex, getDirectionForLang } from '../utils/portfolio';
import { buildWhatsAppUrl, getContextualWhatsAppMessage } from '../utils/conversion';
import { buildProjectShareUrl } from '../utils/deepLink';
import { playMicroSound } from '../utils/sound';
import { WhatsAppIcon } from './Icons';

interface LightboxModalProps {
  items: WorkItem[];
  activeIndex: number;
  lang: Lang;
  onClose: () => void;
  onStep: (delta: -1 | 1) => void;
  onCopySuccess?: (msg: string) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  items,
  activeIndex,
  lang,
  onClose,
  onStep,
  onCopySuccess,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const item = items[activeIndex];
  const dir = getDirectionForLang(lang);

  const stepWithMotion = (delta: -1 | 1) => {
    setSlideDir(delta);
    playMicroSound('tap');
    onStep(delta);
  };

  useEffect(() => {
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        const d: -1 | 1 = dir === 'rtl' ? 1 : -1;
        setSlideDir(d);
        onStep(d);
      }
      if (e.key === 'ArrowRight') {
        const d: -1 | 1 = dir === 'rtl' ? -1 : 1;
        setSlideDir(d);
        onStep(d);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, [dir, onClose, onStep]);

  if (!item) return null;

  const deepDive = getWorkDeepDive(item);
  const isCopied = copiedId === item.id;

  const handleCopyProjectLink = async () => {
    const shareUrl = buildProjectShareUrl(
      window.location.origin,
      window.location.pathname,
      lang,
      item.id
    );

    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        copied = true;
      } catch {
        copied = false;
      } finally {
        document.body.removeChild(textarea);
      }
    }

    if (copied) {
      setCopiedId(item.id);
      playMicroSound('tap');
      onCopySuccess?.(
        lang === 'ar' ? 'تم نسخ رابط المشروع المباشر' : 'Direct project link copied'
      );
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 2200);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    if (!touch) {
      touchStartRef.current = null;
      return;
    }
    const dx = Math.abs(touch.clientX - touchStartRef.current.x);
    const dy = Math.abs(touch.clientY - touchStartRef.current.y);

    if (dx > dy) {
      const delta = computeSwipeDelta(touchStartRef.current.x, touch.clientX, dir);
      if (delta !== 0) {
        stepWithMotion(delta);
      }
    }
    touchStartRef.current = null;
  };

  const indexLabel = formatEditorialIndex(activeIndex + 1, items.length);
  const enterOffset = (dir === 'rtl' ? -1 : 1) * slideDir * 24;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${item.client[lang]} — ${CATEGORY_LABELS[item.category][lang]}`}
      data-testid="portfolio-lightbox"
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[65] bg-[#08090B]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overscroll-contain print:hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar Controls */}
      <div className="absolute top-4 inset-x-4 sm:inset-x-8 flex items-center justify-between pointer-events-none z-10">
        <span
          dir="ltr"
          className="pointer-events-auto text-sm font-mono font-bold text-[#FF3B9A] tabular-nums bg-[#17191D]/90 border border-[#262A31] px-3 py-1.5 rounded-lg"
        >
          {indexLabel}
        </span>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            data-testid="lightbox-copy-link"
            onClick={() => void handleCopyProjectLink()}
            className="h-11 px-3.5 rounded-lg bg-[#17191D] border border-[#343944] hover:border-[#FF3B9A] text-[#F5F5F7] hover:text-[#FF3B9A] inline-flex items-center gap-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            {isCopied ? (
              <Check className="w-4 h-4 text-[#FF3B9A]" aria-hidden="true" />
            ) : (
              <Link2 className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {isCopied
                ? lang === 'ar'
                  ? 'تم النسخ'
                  : 'Link Copied'
                : lang === 'ar'
                  ? 'نسخ رابط المشروع'
                  : 'Copy Link'}
            </span>
          </button>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={UI_COPY.portfolio.closeAria[lang]}
            className="w-11 h-11 rounded-lg bg-[#17191D] border border-[#343944] hover:border-[#FF3B9A] text-[#F5F5F7] hover:text-[#FF3B9A] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Prev Navigation Button */}
      <button
        type="button"
        onClick={() => stepWithMotion(-1)}
        aria-label={UI_COPY.portfolio.prevAria[lang]}
        className="hidden md:inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#17191D] border border-[#343944] hover:border-[#FF3B9A] text-[#F5F5F7] hover:text-[#FF3B9A] transition-colors shrink-0 me-4 cursor-pointer"
      >
        {dir === 'rtl' ? <ChevronRight className="w-6 h-6" /> : <ChevronLeft className="w-6 h-6" />}
      </button>

      {/* Main Content Container */}
      <div className="w-full max-w-5xl max-h-[84vh] overflow-y-auto overscroll-contain bg-[#17191D] border border-[#262A31] rounded-2xl">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={item.id}
            initial={prefersReducedMotion ? false : { opacity: 0.4, x: enterOffset }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0.25, x: -enterOffset }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Enlarged Artwork Stage */}
            <div className="lg:col-span-7 bg-[#0E1013] flex items-center justify-center p-4 sm:p-6 min-h-[260px] lg:min-h-[540px]">
              <img
                src={item.image}
                alt={`${item.client[lang]} — ${CATEGORY_LABELS[item.category][lang]}`}
                decoding="async"
                referrerPolicy="no-referrer"
                className="max-h-[56vh] lg:max-h-[76vh] w-auto max-w-full object-contain rounded-lg"
              />
            </div>

            {/* Client + Structured Case Study Deep-Dive */}
            <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-5 border-t lg:border-t-0 lg:border-s border-[#262A31]">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#A1A7B3]">
                  <span>{CATEGORY_LABELS[item.category][lang]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.market[lang]}</span>
                </div>

                <h3 className="mt-1.5 text-2xl font-black text-[#F5F5F7] leading-snug">
                  {item.client[lang]}
                </h3>

                {/* Verified Outcome Box */}
                <div className="mt-4 p-4 rounded-xl bg-[#111214] border border-[#FF3B9A]/35">
                  <p className="text-xs font-bold text-[#FF3B9A] mb-1">
                    {UI_COPY.portfolio.resultLabel[lang]}
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-[#F5F5F7] leading-relaxed tabular-nums">
                    {item.metric[lang]}
                  </p>
                </div>

                {/* Challenge -> Strategy -> Deliverables Breakdown */}
                <div
                  data-testid="lightbox-case-deepdive"
                  className="mt-4 space-y-3 border-t border-white/[0.06] pt-4"
                >
                  <div>
                    <p className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">
                      {lang === 'ar' ? 'التحدي' : 'Challenge'}
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-[#D4D8E0] leading-relaxed">
                      {deepDive.challenge[lang]}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">
                      {lang === 'ar' ? 'الاستراتيجية والتنفيذ' : 'Strategy & Execution'}
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-[#D4D8E0] leading-relaxed">
                      {deepDive.strategy[lang]}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-white/[0.06]">
                    <p className="text-[11px] font-bold text-[#737A87]">
                      {lang === 'ar' ? 'نطاق التسليم' : 'Deliverables'}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#A1A7B3]">
                      {deepDive.deliverables[lang]}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3.5">
                <a
                  href={buildWhatsAppUrl(
                    getContextualWhatsAppMessage(lang, {
                      source: 'portfolio',
                      label: item.client[lang],
                    })
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="magnetic"
                  onClick={() => playMicroSound('open')}
                  className="w-full h-12 px-5 rounded-xl bg-brand-gradient hover:brightness-110 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#F20089]/25"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'ar'
                      ? `اطلب شغل مشابه لـ ${item.client.ar}`
                      : `Request Similar Results to ${item.client.en}`}
                  </span>
                </a>

                {/* Mobile Prev/Next Row */}
                <div className="flex md:hidden items-center justify-between gap-3 pt-2 border-t border-[#262A31]">
                  <button
                    type="button"
                    onClick={() => stepWithMotion(-1)}
                    className="flex-1 h-11 rounded-lg border border-[#343944] text-sm font-bold text-[#F5F5F7] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {dir === 'rtl' ? (
                      <ChevronRight className="w-4 h-4" />
                    ) : (
                      <ChevronLeft className="w-4 h-4" />
                    )}
                    <span>{lang === 'ar' ? 'السابق' : 'Previous'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepWithMotion(1)}
                    className="flex-1 h-11 rounded-lg border border-[#343944] text-sm font-bold text-[#F5F5F7] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>{lang === 'ar' ? 'التالي' : 'Next'}</span>
                    {dir === 'rtl' ? (
                      <ChevronLeft className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <p className="hidden md:block text-xs text-[#737A87] text-center">
                  {UI_COPY.portfolio.swipeHint[lang]}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Next Navigation Button */}
      <button
        type="button"
        onClick={() => stepWithMotion(1)}
        aria-label={UI_COPY.portfolio.nextAria[lang]}
        className="hidden md:inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#17191D] border border-[#343944] hover:border-[#FF3B9A] text-[#F5F5F7] hover:text-[#FF3B9A] transition-colors shrink-0 ms-4 cursor-pointer"
      >
        {dir === 'rtl' ? <ChevronLeft className="w-6 h-6" /> : <ChevronRight className="w-6 h-6" />}
      </button>
    </motion.div>
  );
};
