import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import type { Lang } from '../data/content';
import { BEFORE_AFTER_STUDIES } from '../data/interactiveContent';
import { buildWhatsAppUrl, getContextualWhatsAppMessage } from '../utils/conversion';
import { playMicroSound } from '../utils/sound';
import { WhatsAppIcon } from './Icons';

interface BeforeAfterShowcaseProps {
  lang: Lang;
}

export const BeforeAfterShowcase: React.FC<BeforeAfterShowcaseProps> = ({ lang }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [splitPercent, setSplitPercent] = useState(52);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const clipLayerRef = useRef<HTMLDivElement | null>(null);
  const dividerRef = useRef<HTMLDivElement | null>(null);
  const rangeInputRef = useRef<HTMLInputElement | null>(null);
  const pctLabelRef = useRef<HTMLSpanElement | null>(null);

  const dragStateRef = useRef<{
    active: boolean;
    lockedHorizontal: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    currentPct: number;
  }>({
    active: false,
    lockedHorizontal: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    currentPct: 52,
  });
  const rafRef = useRef<number>(0);

  const study = BEFORE_AFTER_STUDIES[activeIdx];
  const whatsappUrl = buildWhatsAppUrl(
    getContextualWhatsAppMessage(lang, {
      source: 'before-after',
      label: study.brand[lang],
    })
  );

  // Direct GPU-friendly DOM update during active pointer drag (0 React re-renders per pixel)
  const applyVisualSplit = useCallback((pct: number) => {
    dragStateRef.current.currentPct = pct;
    if (clipLayerRef.current) {
      clipLayerRef.current.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    }
    if (dividerRef.current) {
      dividerRef.current.style.left = `${pct}%`;
    }
    if (rangeInputRef.current) {
      rangeInputRef.current.value = String(pct);
    }
    if (pctLabelRef.current) {
      pctLabelRef.current.textContent = `${pct}%`;
    }
  }, []);

  useEffect(() => {
    applyVisualSplit(splitPercent);
  }, [splitPercent, activeIdx, applyVisualSplit]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const computePercentFromClientX = (clientX: number): number => {
    const el = stageRef.current;
    if (!el) return dragStateRef.current.currentPct;
    const rect = el.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    return Math.round(Math.max(8, Math.min(92, rawPct)));
  };

  const scheduleVisualUpdate = (clientX: number) => {
    const nextPct = computePercentFromClientX(clientX);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      applyVisualSplit(nextPct);
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const isMouse = e.pointerType === 'mouse';
    const isHandle = Boolean((e.target as HTMLElement | null)?.closest('[data-ba-handle]'));

    dragStateRef.current = {
      active: true,
      lockedHorizontal: isMouse || isHandle,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      currentPct: dragStateRef.current.currentPct,
    };

    if (isMouse || isHandle) {
      e.currentTarget.setPointerCapture(e.pointerId);
      scheduleVisualUpdate(e.clientX);
      playMicroSound('tap');
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.active) return;

    if (!state.lockedHorizontal) {
      const dx = Math.abs(e.clientX - state.startX);
      const dy = Math.abs(e.clientY - state.startY);
      if (dy > 8 && dy > dx) {
        // User is scrolling vertically on touch — release cleanly so page scroll stays silky
        state.active = false;
        return;
      }
      if (dx > 6 && dx >= dy) {
        state.lockedHorizontal = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if capture not supported
        }
        playMicroSound('tap');
      } else {
        return;
      }
    }

    scheduleVisualUpdate(e.clientX);
  };

  const handlePointerUp = () => {
    if (!dragStateRef.current.active) return;
    const finalPct = dragStateRef.current.currentPct;
    dragStateRef.current.active = false;
    dragStateRef.current.lockedHorizontal = false;
    setSplitPercent(finalPct);
  };

  return (
    <div
      data-testid="before-after-showcase"
      className="mb-12 rounded-2xl bg-[#18191C] border border-white/[0.08] p-5 sm:p-7"
    >
      {/* Header + 3 Flagship Case Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/[0.06] mb-6">
        <div>
          <p className="text-xs font-mono font-bold text-[#FF3B9A] tracking-wider uppercase">
            {lang === 'ar'
              ? 'قبل وبعد · اسحب للمقارنة'
              : 'BEFORE & AFTER · DRAG TO COMPARE'}
          </p>
          <h3 className="mt-1 text-xl sm:text-2xl font-black text-[#F5F5F7]">
            {lang === 'ar'
              ? 'تحوّل أقوى 3 حملات بالأرقام الحقيقية'
              : 'Top 3 Campaign Transformations in Real Numbers'}
          </h3>
        </div>

        <div
          role="tablist"
          aria-label={lang === 'ar' ? 'اختر دراسة الحالة' : 'Select case study'}
          className="flex flex-wrap items-center gap-2"
        >
          {BEFORE_AFTER_STUDIES.map((item, idx) => {
            const selected = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActiveIdx(idx);
                  setSplitPercent(52);
                  playMicroSound('filter');
                }}
                className={`h-10 px-3.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  selected
                    ? 'bg-brand-gradient text-white shadow-md shadow-[#F20089]/25'
                    : 'bg-[#111214] border border-white/[0.08] text-[#9CA3AF] hover:text-[#F5F5F7] hover:border-white/[0.18]'
                }`}
              >
                0{idx + 1} · {item.brand[lang]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Interactive Drag Comparison Stage (touch-pan-y allows silky vertical scroll on mobile!) */}
        <div className="lg:col-span-7">
          <div
            ref={stageRef}
            dir="ltr"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-white/[0.1] bg-[#0E1013] select-none touch-pan-y cursor-ew-resize"
          >
            {/* Base Layer: AFTER (Performance Ads Results) */}
            <img
              src={study.afterImage}
              alt={study.afterLabel[lang]}
              draggable={false}
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Clipped Overlay Layer: BEFORE (Creative / Pre-Scale Asset) */}
            <div
              ref={clipLayerRef}
              className="absolute inset-0 overflow-hidden will-change-[clip-path]"
              style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
            >
              <img
                src={study.beforeImage}
                alt={study.beforeLabel[lang]}
                draggable={false}
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover brightness-90"
              />
            </div>

            {/* Corner Labels */}
            <span className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#111214]/90 border border-white/[0.12] text-[11px] font-bold text-[#F5F5F7]">
              {lang === 'ar' ? 'قبل' : 'BEFORE'}
            </span>
            <span className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-md bg-brand-gradient text-[11px] font-extrabold text-white shadow-md">
              {lang === 'ar' ? 'بعد · النتائج' : 'AFTER · RESULTS'}
            </span>

            {/* Vertical Divider & Brand Gradient Grab Handle (touch-none on handle for instant grab) */}
            <div
              ref={dividerRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-[2px] bg-brand-gradient-vertical shadow-[0_0_16px_rgba(242,0,137,0.75)]"
              style={{ left: `${splitPercent}%` }}
            >
              <div
                data-ba-handle="true"
                className="pointer-events-auto touch-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-brand-gradient text-white shadow-xl grid place-items-center border-2 border-[#111214]"
              >
                <MoveHorizontal className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Accessible Keyboard Range Control */}
          <div className="mt-3 flex items-center gap-3">
            <span className="text-[11px] font-mono text-[#9CA3AF] shrink-0">
              {lang === 'ar' ? 'اسحب المؤشر' : 'Drag slider'}
            </span>
            <input
              ref={rangeInputRef}
              type="range"
              min={8}
              max={92}
              value={splitPercent}
              aria-label={
                lang === 'ar'
                  ? `مقارنة قبل وبعد لمشروع ${study.brand.ar}`
                  : `Before and after comparison for ${study.brand.en}`
              }
              onChange={(e) => {
                const next = Number(e.target.value);
                applyVisualSplit(next);
                setSplitPercent(next);
              }}
              className="w-full accent-[#F20089] cursor-pointer"
            />
            <span
              ref={pctLabelRef}
              dir="ltr"
              className="text-[11px] font-mono font-bold text-[#FF3B9A] tabular-nums w-9 text-end"
            >
              {splitPercent}%
            </span>
          </div>
        </div>

        {/* Comparative Breakdown + Contextual Pre-Filled WhatsApp CTA */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          <div>
            <p className="text-xs font-bold text-[#9CA3AF]">{study.market[lang]}</p>
            <h4 className="mt-1 text-2xl font-black text-[#F5F5F7]">{study.brand[lang]}</h4>
            <p className="mt-2 text-lg font-black text-brand-gradient font-mono tabular-nums inline-block">
              {study.headlineMetric[lang]}
            </p>

            <div className="mt-5 space-y-3">
              <div className="rounded-xl bg-[#111214] border border-white/[0.06] p-3.5">
                <p className="text-xs font-bold text-[#9CA3AF]">{study.beforeLabel[lang]}</p>
                <p className="mt-1 text-sm text-[#D4D8E0] leading-relaxed">
                  {study.beforeNote[lang]}
                </p>
              </div>
              <div className="rounded-xl bg-[#111214] border border-[#FF3B9A]/40 p-3.5">
                <p className="text-xs font-bold text-[#FF3B9A]">{study.afterLabel[lang]}</p>
                <p className="mt-1 text-sm font-semibold text-[#F5F5F7] leading-relaxed">
                  {study.afterNote[lang]}
                </p>
              </div>
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="magnetic"
            onClick={() => playMicroSound('open')}
            className="h-12 px-5 rounded-xl bg-brand-gradient hover:brightness-110 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shadow-lg shadow-[#F20089]/25"
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            <span>
              {lang === 'ar'
                ? `عايز نتيجة مشابهة لـ ${study.brand.ar}`
                : `Build Similar Results to ${study.brand.en}`}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
};
