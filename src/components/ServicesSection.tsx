import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { SERVICES, UI_COPY, type Lang, type WorkCategory } from '../data/content';
import { buildWhatsAppUrl, getContextualWhatsAppMessage } from '../utils/conversion';
import { playMicroSound } from '../utils/sound';
import { SpotlightCard } from './SpotlightCard';
import { WhatsAppIcon } from './Icons';

interface ServicesSectionProps {
  lang: Lang;
  onJumpToCategory: (category: Exclude<WorkCategory, 'all'>) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ lang, onJumpToCategory }) => {
  const isRtl = lang === 'ar';
  const prefersReducedMotion = useReducedMotion();
  const [hoveredServiceId, setHoveredServiceId] = useState<string | null>(null);

  return (
    <section id="services" className="py-16 lg:py-24 border-b border-white/[0.06]">
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12">
          <div className="flex items-center gap-3 text-sm font-bold mb-2">
            <span dir="ltr" className="font-mono text-[#FF3B9A] tabular-nums">
              {UI_COPY.sections.services}
            </span>
            <span aria-hidden="true" className="text-[#343944]">
              /
            </span>
            <span className="text-[#FF3B9A] tracking-wide">
              {UI_COPY.services.eyebrow[lang]}
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-[#F5F5F7] leading-tight text-balance">
            {UI_COPY.services.heading[lang]}
          </h2>
          <p className="mt-3 text-base text-[#9CA3AF] leading-relaxed">
            {UI_COPY.services.subtitle[lang]}
          </p>
        </div>

        {/* 08 Services Grid — Spotlight Hover Border + Real Work Thumbnail + Contextual WhatsApp Action */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {SERVICES.map((service) => {
            const isHovered = hoveredServiceId === service.id;
            const serviceWaUrl = buildWhatsAppUrl(
              getContextualWhatsAppMessage(lang, {
                source: 'service',
                label: service.title[lang],
              })
            );

            const handleActivate = () => {
              playMicroSound('filter');
              if (service.filterCategory) {
                onJumpToCategory(service.filterCategory);
              } else if (service.sectionHref) {
                const target = document.querySelector(service.sectionHref);
                target?.scrollIntoView({ behavior: 'smooth' });
              }
            };

            return (
              <div key={service.id} className="relative">
                <SpotlightCard
                  onMouseEnterCard={() => setHoveredServiceId(service.id)}
                  onMouseLeaveCard={() =>
                    setHoveredServiceId((prev) => (prev === service.id ? null : prev))
                  }
                  className="group w-full text-start rounded-2xl p-4 sm:p-5"
                >
                  <div className="flex items-center gap-4 sm:gap-5">
                    {/* Real Work Thumbnail instead of generic icon */}
                    <button
                      type="button"
                      onClick={handleActivate}
                      aria-label={service.title[lang]}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-[#111214] border border-white/[0.08] shrink-0 cursor-pointer"
                    >
                      <img
                        src={service.thumbnail}
                        alt={service.title[lang]}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </button>

                    {/* Numbered Editorial Copy + Direct Sample & Pre-Filled WhatsApp Links */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          dir="ltr"
                          className="text-sm font-mono font-bold text-[#FF3B9A] tabular-nums"
                        >
                          {service.number}
                        </span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={handleActivate}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#9CA3AF] hover:text-[#FF3B9A] transition-colors duration-200 whitespace-nowrap cursor-pointer"
                          >
                            <span>
                              {service.filterCategory
                                ? UI_COPY.services.exploreWork[lang]
                                : UI_COPY.services.exploreEvents[lang]}
                            </span>
                            {isRtl ? (
                              <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>

                          <a
                            href={serviceWaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor="magnetic"
                            aria-label={
                              lang === 'ar'
                                ? `اطلب ${service.title.ar} عبر واتساب`
                                : `Inquire about ${service.title.en} on WhatsApp`
                            }
                            onClick={() => playMicroSound('open')}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#FF3B9A] hover:text-[#FF9E1B] transition-colors whitespace-nowrap"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                            <span className="hidden sm:inline">
                              {lang === 'ar' ? 'اطلب الخدمة' : 'Inquire'}
                            </span>
                          </a>
                        </div>
                      </div>

                      <h3 className="mt-1.5 text-lg font-extrabold text-[#F5F5F7] group-hover:text-[#FF3B9A] transition-colors duration-200 leading-snug">
                        <button
                          type="button"
                          onClick={handleActivate}
                          className="text-start cursor-pointer"
                        >
                          {service.title[lang]}
                        </button>
                      </h3>

                      <p className="mt-1.5 text-sm text-[#9CA3AF] leading-relaxed line-clamp-2">
                        {service.description[lang]}
                      </p>
                    </div>
                  </div>
                </SpotlightCard>

                {/* Subtle Desktop Hover Enlarged Preview Tooltip */}
                <AnimatePresence>
                  {isHovered && !prefersReducedMotion && (
                    <motion.div
                      aria-hidden="true"
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="hidden xl:block pointer-events-none absolute -top-24 end-5 z-30 w-44 rounded-xl overflow-hidden bg-[#111214] border border-[#FF3B9A]/60 shadow-2xl shadow-black/70"
                    >
                      <img
                        src={service.thumbnail}
                        alt=""
                        className="w-full h-24 object-cover"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
