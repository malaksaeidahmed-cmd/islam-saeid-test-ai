import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  UI_COPY,
  type Lang,
  type WorkItem,
} from '../data/content';
import { computeSwipeDelta, formatEditorialIndex, getDirectionForLang } from '../utils/portfolio';
import { buildWhatsAppUrl, getContextualWhatsAppMessage } from '../utils/conversion';
import { playMicroSound } from '../utils/sound';
import { WhatsAppIcon } from './Icons';

interface LightboxModalProps {
  items: WorkItem[];
  activeIndex: number;
  lang: Lang;
  onClose: () => void;
  onStep: (delta: -1 | 1) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  items,
  activeIndex,
  lang,
  onClose,
  onStep,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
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
    };
  }, [dir, onClose, onStep]);

  if (!item) return null;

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

    // Only trigger swipe when gesture is clearly horizontal so modal vertical scroll stays smooth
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
      className="fixed inset-0 z-[65] bg-[#08090B]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overscroll-contain"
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
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label={UI_COPY.portfolio.closeAria[lang]}
          className="pointer-events-auto w-11 h-11 rounded-lg bg-[#17191D] border border-[#343944] hover:border-[#FF3B9A] text-[#F5F5F7] hover:text-[#FF3B9A] inline-flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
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

      {/* Main Content Container (fixed overflow-y-auto without conflicting overflow-hidden) */}
      <div className="w-full max-w-5xl max-h-[86vh] overflow-y-auto overscroll-contain bg-[#17191D] border border-[#262A31] rounded-2xl">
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
            <div className="lg:col-span-7 bg-[#0E1013] flex items-center justify-center p-4 sm:p-6 min-h-[280px] lg:min-h-[520px]">
              <img
                src={item.image}
                alt={`${item.client[lang]} — ${CATEGORY_LABELS[item.category][lang]}`}
                decoding="async"
                referrerPolicy="no-referrer"
                className="max-h-[60vh] lg:max-h-[76vh] w-auto max-w-full object-contain rounded-lg"
              />
            </div>

            {/* Client & Concrete Result Details */}
            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-s border-[#262A31]">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#A1A7B3]">
                  <span>{CATEGORY_LABELS[item.category][lang]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.market[lang]}</span>
                </div>

                <h3 className="mt-2 text-2xl font-black text-[#F5F5F7] leading-snug">
                  {item.client[lang]}
                </h3>

                {/* Concrete Result Box */}
                <div className="mt-5 p-4 rounded-xl bg-[#111214] border border-[#FF3B9A]/35">
                  <p className="text-xs font-bold text-[#FF3B9A] mb-1.5">
                    {UI_COPY.portfolio.resultLabel[lang]}
                  </p>
                  <p className="text-base font-extrabold text-[#F5F5F7] leading-relaxed tabular-nums">
                    {item.metric[lang]}
                  </p>
                </div>

                <p className="mt-5 text-sm sm:text-base text-[#A1A7B3] leading-relaxed">
                  {item.summary[lang]}
                </p>
              </div>

              <div className="space-y-4">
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
