import React, { useEffect, useRef, useState } from 'react';
import { LayoutGrid, X } from 'lucide-react';
import {
  CLIENT_LOGOS,
  PROOF_STATS,
  UI_COPY,
  type ClientLogoItem,
  type Lang,
  type ProofStat,
} from '../data/content';
import { formatCounterValue } from '../utils/portfolio';

interface ProofBarProps {
  lang: Lang;
}

const AnimatedStatCell: React.FC<{
  stat: ProofStat;
  lang: Lang;
  started: boolean;
}> = ({ stat, lang, started }) => {
  const [value, setValue] = useState(stat.target);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!started || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setValue(stat.target);
      return;
    }

    const durationMs = 1050;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(eased * stat.target);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setValue(stat.target);
      }
    };

    setValue(0);
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [started, stat.target]);

  const prefix = stat.prefix ? stat.prefix[lang] : '';
  const suffix = stat.suffix[lang];
  const hasArabicSuffix = /[\u0600-\u06FF]/.test(suffix);

  return (
    <div className="bg-[#18191C] p-6 sm:p-7 flex flex-col justify-between">
      <div>
        {hasArabicSuffix ? (
          <div className="flex items-baseline gap-2 text-[#B8FF00] leading-none">
            <span
              dir="ltr"
              className="text-3xl sm:text-4xl lg:text-[2.65rem] font-black font-mono tabular-nums tracking-tight"
            >
              {formatCounterValue(value, prefix, '')}
            </span>
            <span className="text-2xl sm:text-3xl font-black">{suffix.trim()}</span>
          </div>
        ) : (
          <div
            dir="ltr"
            className="text-3xl sm:text-4xl lg:text-[2.65rem] font-black text-[#B8FF00] font-mono tabular-nums leading-none tracking-tight inline-block"
          >
            {formatCounterValue(value, prefix, suffix)}
          </div>
        )}
        <h3 className="mt-3 text-base font-extrabold text-[#F5F5F7] leading-snug">
          {stat.label[lang]}
        </h3>
      </div>
      <p className="mt-2.5 text-sm text-[#9CA3AF] leading-relaxed">{stat.detail[lang]}</p>
    </div>
  );
};

const LogoTile: React.FC<{ logo: ClientLogoItem; lang: Lang; compact?: boolean }> = ({
  logo,
  lang,
  compact = false,
}) => {
  const plateClass =
    logo.surface === 'light'
      ? 'bg-[#F4F5F7] border-black/5'
      : 'bg-[#111214] border-white/[0.08]';

  return (
    <div
      className={`group rounded-xl bg-[#18191C] border border-white/[0.06] hover:border-[#B8FF00]/60 transition-colors duration-200 flex flex-col items-center shrink-0 ${
        compact ? 'p-2.5 w-full' : 'p-2.5 w-[158px] sm:w-[172px]'
      }`}
    >
      <div
        className={`w-full h-[68px] sm:h-[74px] rounded-lg border px-3 py-2 flex items-center justify-center overflow-hidden ${plateClass}`}
      >
        <img
          src={logo.image}
          alt={logo.name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="max-h-full max-w-full w-auto h-auto object-contain transition-transform duration-200 group-hover:scale-105"
        />
      </div>
      <div className="w-full mt-2 px-1 flex items-center justify-between gap-2 text-[11px]">
        <span className="font-bold text-[#E5E7EB] truncate">{logo.name}</span>
        <span className="font-semibold text-[#737A87] shrink-0">{logo.region[lang]}</span>
      </div>
    </div>
  );
};

export const ProofBar: React.FC<ProofBarProps> = ({ lang }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [counterStarted, setCounterStarted] = useState(false);
  const [rosterOpen, setRosterOpen] = useState(false);

  const rowOneLogos = CLIENT_LOGOS.slice(0, 14);
  const rowTwoLogos = CLIENT_LOGOS.slice(14, 28);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || counterStarted) return;

    if (!('IntersectionObserver' in window)) {
      setCounterStarted(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setCounterStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [counterStarted]);

  useEffect(() => {
    if (!rosterOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setRosterOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [rosterOpen]);

  return (
    <section id="results" ref={sectionRef} className="py-16 lg:py-20 border-b border-white/[0.06]">
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-10">
          <div className="flex items-center gap-3 text-sm font-bold mb-2">
            <span dir="ltr" className="font-mono text-[#B8FF00] tabular-nums">
              {UI_COPY.sections.proof}
            </span>
            <span aria-hidden="true" className="text-[#343944]">
              /
            </span>
            <span className="text-[#B8FF00] tracking-wide">{UI_COPY.proof.eyebrow[lang]}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-[#F5F5F7] leading-tight text-balance">
            {UI_COPY.proof.heading[lang]}
          </h2>
        </div>

        {/* 4-Column Tabular Metrics Strip */}
        <div
          data-testid="proof-stats-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/[0.06] border border-white/[0.06] rounded-2xl overflow-hidden"
        >
          {PROOF_STATS.map((stat) => (
            <AnimatedStatCell
              key={stat.id}
              stat={stat}
              lang={lang}
              started={counterStarted}
            />
          ))}
        </div>

        {/* 28 Real Brand Logos Dual-Row Marquee (Pauses on Hover, Touch-Scrollable on Mobile) */}
        <div className="mt-12 pt-10 border-t border-white/[0.06]">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <p className="text-sm font-bold text-[#9CA3AF]">{UI_COPY.proof.clientsLead[lang]}</p>
            <button
              type="button"
              onClick={() => setRosterOpen(true)}
              className="h-10 px-4 rounded-lg bg-[#18191C] border border-white/[0.1] hover:border-[#B8FF00] text-sm font-bold text-[#F5F5F7] hover:text-[#B8FF00] inline-flex items-center gap-2 transition-colors duration-200 cursor-pointer whitespace-nowrap"
            >
              <LayoutGrid className="w-4 h-4 text-[#B8FF00]" aria-hidden="true" />
              <span>{UI_COPY.proof.viewBoardsBtn[lang]}</span>
            </button>
          </div>

          <div
            dir="ltr"
            data-testid="client-logos-marquee"
            className="client-marquee relative overflow-x-auto sm:overflow-hidden no-scrollbar py-5 space-y-3.5 border-y border-white/[0.06] bg-[#141518] rounded-2xl"
            aria-label={UI_COPY.proof.clientsLead[lang]}
          >
            {/* Subtle Edge Fades (Desktop/Tablet) */}
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-16 z-10 bg-gradient-to-r from-[#141518] to-transparent"
            />
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-16 z-10 bg-gradient-to-l from-[#141518] to-transparent"
            />

            {/* Row 1: Brands 01 - 14 */}
            <div className="client-marquee-track">
              {[0, 1].map((loopIndex) => (
                <div key={loopIndex} className="flex items-center gap-3.5 pe-3.5 shrink-0">
                  {rowOneLogos.map((logo) => (
                    <LogoTile key={`r1-${loopIndex}-${logo.id}`} logo={logo} lang={lang} />
                  ))}
                </div>
              ))}
            </div>

            {/* Row 2: Brands 15 - 28 (Opposing Direction) */}
            <div className="client-marquee-track-reverse">
              {[0, 1].map((loopIndex) => (
                <div key={loopIndex} className="flex items-center gap-3.5 pe-3.5 shrink-0">
                  {rowTwoLogos.map((logo) => (
                    <LogoTile key={`r2-${loopIndex}-${logo.id}`} logo={logo} lang={lang} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Full 28 Brand Logos Roster Modal */}
      {rosterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={UI_COPY.proof.boardsModalTitle[lang]}
          className="fixed inset-0 z-[65] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRosterOpen(false);
          }}
        >
          <div className="relative w-full max-w-5xl bg-[#18191C] border border-white/[0.1] rounded-2xl p-5 sm:p-7 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/[0.06] mb-6">
              <h3 className="text-xl font-black text-[#F5F5F7]">
                {UI_COPY.proof.boardsModalTitle[lang]}
              </h3>
              <button
                type="button"
                onClick={() => setRosterOpen(false)}
                aria-label={UI_COPY.portfolio.closeAria[lang]}
                className="w-11 h-11 rounded-lg border border-white/[0.1] hover:border-[#B8FF00] text-[#F5F5F7] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {CLIENT_LOGOS.map((logo) => (
                <LogoTile key={`modal-${logo.id}`} logo={logo} lang={lang} compact />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
