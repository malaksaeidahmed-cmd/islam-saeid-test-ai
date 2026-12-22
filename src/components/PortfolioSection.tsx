import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Expand } from 'lucide-react';
import {
  CATEGORY_LABELS,
  PORTFOLIO_WORKS,
  UI_COPY,
  type Lang,
  type WorkCategory,
  type WorkItem,
} from '../data/content';
import {
  filterWorks,
  formatEditorialIndex,
  getCategoryCounts,
  getNextLightboxIndex,
} from '../utils/portfolio';
import { LightboxModal } from './LightboxModal';
import { BeforeAfterShowcase } from './BeforeAfterShowcase';
import { playMicroSound } from '../utils/sound';

interface PortfolioSectionProps {
  lang: Lang;
  activeCategory: WorkCategory;
  onSelectCategory: (cat: WorkCategory) => void;
  activeWorkId: string | null;
  onSelectWorkId: (id: string | null) => void;
  onToast?: (message: string) => void;
}

const FILTER_ORDER: WorkCategory[] = [
  'all',
  'campaigns',
  'social',
  'photo',
  'packaging',
  'websites',
  'branding',
];

const MockupArtworkFrame: React.FC<{ item: WorkItem; lang: Lang }> = ({ item, lang }) => {
  const altText = `${item.client[lang]} — ${CATEGORY_LABELS[item.category][lang]}`;

  if (item.frame === 'laptop-browser') {
    return (
      <div className="p-3 pb-0 bg-[#121417]">
        <div className="rounded-t-lg border border-b-0 border-white/[0.08] bg-[#1B1E24] overflow-hidden">
          <div
            dir="ltr"
            className="h-6 px-2.5 flex items-center gap-1.5 border-b border-white/[0.08] bg-[#16191E]"
          >
            <span className="w-2 h-2 rounded-full bg-[#3A404B]" />
            <span className="w-2 h-2 rounded-full bg-[#3A404B]" />
            <span className="w-2 h-2 rounded-full bg-[#3A404B]" />
            <span className="ms-2 text-[10px] font-mono text-[#737A87] truncate">
              {item.client.en.toLowerCase().replace(/[^a-z0-9]+/g, '')}.com
            </span>
          </div>
          <div className="aspect-[4/3.6] overflow-hidden bg-[#0E1013]">
            <img
              src={item.image}
              alt={altText}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>
      </div>
    );
  }

  if (item.frame === 'mobile-feed') {
    return (
      <div className="p-3.5 pb-0 bg-[#121417] flex justify-center">
        <div className="w-full rounded-t-2xl border-2 border-b-0 border-white/[0.08] bg-[#0B0C0E] p-1.5 pb-0 overflow-hidden">
          <div className="w-12 h-1 rounded-full bg-[#2C313A] mx-auto my-1.5" />
          <div className="aspect-[4/3.8] rounded-t-lg overflow-hidden bg-[#0E1013]">
            <img
              src={item.image}
              alt={altText}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>
      </div>
    );
  }

  if (item.frame === 'campaign-dashboard') {
    return (
      <div className="p-3 pb-0 bg-[#121417]">
        <div className="rounded-t-lg border border-b-0 border-white/[0.08] bg-[#0E1013] overflow-hidden">
          <div
            dir="ltr"
            className="h-6 px-2.5 flex items-center justify-between border-b border-white/[0.06] bg-[#16191E]"
          >
            <span className="text-[10px] font-mono font-bold text-[#FF3B9A]">ADS MANAGER</span>
            <span className="text-[10px] font-mono text-[#737A87]">META · LIVE RESULTS</span>
          </div>
          <div className="aspect-[4/3.6] overflow-hidden bg-[#0B0C0E]">
            <img
              src={item.image}
              alt={altText}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="aspect-[4/3.85] overflow-hidden bg-[#0E1013]">
      <img
        src={item.image}
        alt={altText}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
    </div>
  );
};

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({
  lang,
  activeCategory,
  onSelectCategory,
  activeWorkId,
  onSelectWorkId,
  onToast,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const counts = useMemo(() => getCategoryCounts(PORTFOLIO_WORKS), []);
  const globalPositionMap = useMemo(() => {
    const map = new Map<string, number>();
    PORTFOLIO_WORKS.forEach((w, idx) => map.set(w.id, idx + 1));
    return map;
  }, []);

  const visibleWorks = useMemo(
    () => filterWorks(PORTFOLIO_WORKS, activeCategory),
    [activeCategory]
  );

  // If deep-linked to a work outside the currently filtered category, use the full list for the lightbox
  const lightboxItems = useMemo(() => {
    if (!activeWorkId) return visibleWorks;
    const inVisible = visibleWorks.some((w) => w.id === activeWorkId);
    return inVisible ? visibleWorks : PORTFOLIO_WORKS;
  }, [activeWorkId, visibleWorks]);

  const lightboxIndex = useMemo(() => {
    if (!activeWorkId) return null;
    const idx = lightboxItems.findIndex((w) => w.id === activeWorkId);
    return idx >= 0 ? idx : null;
  }, [activeWorkId, lightboxItems]);

  const handleCategoryChange = (cat: WorkCategory) => {
    onSelectWorkId(null);
    onSelectCategory(cat);
    playMicroSound('filter');
  };

  return (
    <section id="work" className="py-16 lg:py-24 border-b border-white/[0.06]">
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 text-sm font-bold mb-2">
              <span dir="ltr" className="font-mono text-[#FF3B9A] tabular-nums">
                {UI_COPY.sections.portfolio}
              </span>
              <span aria-hidden="true" className="text-[#343944]">
                /
              </span>
              <span className="text-[#FF3B9A] tracking-wide">
                {UI_COPY.portfolio.eyebrow[lang]}
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-[#F5F5F7] leading-tight text-balance">
              {UI_COPY.portfolio.heading[lang]}
            </h2>
            <p className="mt-3 text-base text-[#9CA3AF] leading-relaxed">
              {UI_COPY.portfolio.subtitle[lang]}
            </p>
          </div>

          <p
            data-testid="portfolio-count"
            aria-live="polite"
            className="text-sm font-mono font-bold text-[#9CA3AF] tabular-nums whitespace-nowrap shrink-0"
          >
            {UI_COPY.portfolio.showingPrefix[lang]} {visibleWorks.length}{' '}
            {UI_COPY.portfolio.ofWord[lang]} {PORTFOLIO_WORKS.length}{' '}
            {UI_COPY.portfolio.worksWord[lang]}
          </p>
        </div>

        {/* Interactive Before / After Slider for Top 3 Flagship Campaigns */}
        <BeforeAfterShowcase lang={lang} />

        {/* Interactive Filter Tabs with Framer Motion layoutId Sliding Active Pill */}
        <div
          role="group"
          aria-label={lang === 'ar' ? 'تصفية الأعمال حسب المجال' : 'Filter portfolio by category'}
          className="flex flex-wrap items-center gap-2 mb-9"
        >
          {FILTER_ORDER.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleCategoryChange(cat)}
                className={`relative h-11 px-4 rounded-lg text-sm font-bold inline-flex items-center gap-2 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-white'
                    : 'bg-[#18191C] border border-white/[0.06] text-[#9CA3AF] hover:text-[#F5F5F7] hover:border-white/[0.15]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activePortfolioFilter"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 460, damping: 34 }
                    }
                    className="absolute inset-0 rounded-lg bg-brand-gradient shadow-md shadow-[#F20089]/25"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{CATEGORY_LABELS[cat][lang]}</span>
                <span
                  dir="ltr"
                  className={`relative z-10 text-xs font-mono tabular-nums ${
                    isActive ? 'text-white/85' : 'text-[#737A87]'
                  }`}
                >
                  {counts[cat]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Unified Portfolio Grid */}
        <motion.div
          key={activeCategory}
          data-testid="portfolio-grid"
          initial={prefersReducedMotion ? false : { opacity: 0.6, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {visibleWorks.map((item, idx) => {
            const globalPosition = globalPositionMap.get(item.id) ?? idx + 1;
            const editorialNo = formatEditorialIndex(globalPosition, PORTFOLIO_WORKS.length);

            return (
              <button
                key={item.id}
                type="button"
                data-cursor="view"
                data-work-id={item.id}
                onClick={() => {
                  onSelectWorkId(item.id);
                  playMicroSound('open');
                }}
                aria-label={`${item.client[lang]} — ${CATEGORY_LABELS[item.category][lang]}`}
                className="portfolio-card-perf group text-start rounded-2xl overflow-hidden bg-[#18191C] border border-white/[0.06] hover:border-[#FF3B9A]/80 hover:-translate-y-0.5 transition-[border-color,transform] duration-200 flex flex-col cursor-pointer"
              >
                <div className="relative w-full overflow-hidden">
                  <MockupArtworkFrame item={item} lang={lang} />
                  <div
                    aria-hidden="true"
                    className="absolute top-3 end-3 w-9 h-9 rounded-lg bg-[#111214]/85 border border-white/[0.12] text-[#F5F5F7] opacity-0 group-hover:opacity-100 transition-opacity duration-200 grid place-items-center"
                  >
                    <Expand className="w-4 h-4 text-[#FF3B9A]" />
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between border-t border-white/[0.06]">
                  <div>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-semibold text-[#9CA3AF]">
                        {CATEGORY_LABELS[item.category][lang]} · {item.market[lang]}
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono font-bold text-[#FF3B9A] tabular-nums shrink-0"
                      >
                        {editorialNo}
                      </span>
                    </div>

                    <h3 className="mt-2 text-lg font-extrabold text-[#F5F5F7] group-hover:text-[#FF3B9A] transition-colors duration-200 leading-snug">
                      {item.client[lang]}
                    </h3>
                  </div>

                  <p className="mt-3 pt-3 border-t border-white/[0.06] text-xs sm:text-sm font-semibold text-[#D4D8E0] line-clamp-2 leading-relaxed tabular-nums">
                    {item.metric[lang]}
                  </p>
                </div>
              </button>
            );
          })}
        </motion.div>
      </div>

      {lightboxIndex !== null && (
        <LightboxModal
          items={lightboxItems}
          activeIndex={lightboxIndex}
          lang={lang}
          onClose={() => onSelectWorkId(null)}
          onCopySuccess={onToast}
          onStep={(delta) => {
            const nextIdx = getNextLightboxIndex(lightboxIndex, delta, lightboxItems.length);
            const nextItem = lightboxItems[nextIdx];
            if (nextItem) onSelectWorkId(nextItem.id);
          }}
        />
      )}
    </section>
  );
};
