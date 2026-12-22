import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Check } from 'lucide-react';
import { EVENTS_LIST, TIMELINE_ITEMS, UI_COPY, type Lang } from '../data/content';
import { EVENT_OPS_CAPABILITIES, EVENT_OPS_METRICS } from '../data/interactiveContent';
import { buildWhatsAppUrl, getContextualWhatsAppMessage } from '../utils/conversion';
import { playMicroSound } from '../utils/sound';
import { WhatsAppIcon } from './Icons';

interface JourneyEventsSectionProps {
  lang: Lang;
}

export const JourneyEventsSection: React.FC<JourneyEventsSectionProps> = ({ lang }) => {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeOpsCapId, setActiveOpsCapId] = useState<string>(EVENT_OPS_CAPABILITIES[0].id);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const lineScaleY = useTransform(smoothScroll, [0, 1], [0.06, 1]);

  const activeOpsCap =
    EVENT_OPS_CAPABILITIES.find((c) => c.id === activeOpsCapId) ?? EVENT_OPS_CAPABILITIES[0];

  const eventOpsWhatsAppUrl = buildWhatsAppUrl(
    getContextualWhatsAppMessage(lang, {
      source: 'events',
      label: activeOpsCap.tab[lang],
    })
  );

  return (
    <section id="experience" className="py-16 lg:py-24 border-b border-white/[0.06]">
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
        {/* About Header + 3 Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start pb-16 border-b border-white/[0.06]">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3 text-sm font-bold mb-2">
              <span dir="ltr" className="font-mono text-[#FF3B9A] tabular-nums">
                {UI_COPY.sections.journey}
              </span>
              <span aria-hidden="true" className="text-[#343944]">
                /
              </span>
              <span className="text-[#FF3B9A] tracking-wide">
                {UI_COPY.journey.eyebrow[lang]}
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-[#F5F5F7] leading-tight text-balance">
              {UI_COPY.journey.heading[lang]}
            </h2>
            <p className="mt-5 text-base sm:text-lg text-[#9CA3AF] leading-relaxed">
              {UI_COPY.journey.bioLead[lang]}
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 gap-4">
            {UI_COPY.journey.pillars.map((pillar, idx) => (
              <div
                key={idx}
                className="bg-[#18191C] border border-white/[0.06] rounded-xl p-5 flex items-start gap-4"
              >
                <span
                  dir="ltr"
                  className="text-sm font-mono font-bold text-[#FF3B9A] tabular-nums pt-0.5 shrink-0"
                >
                  0{idx + 1}
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-[#F5F5F7]">
                    {pillar.title[lang]}
                  </h3>
                  <p className="mt-1 text-sm text-[#9CA3AF] leading-relaxed">
                    {pillar.body[lang]}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll-Linked Interactive Career Timeline (2021 -> Present) */}
        <div className="py-16 border-b border-white/[0.06]">
          <h3 className="text-xl sm:text-2xl font-black text-[#F5F5F7] mb-10">
            {UI_COPY.journey.timelineHeading[lang]}
          </h3>

          <div ref={timelineRef} className="relative">
            <div
              aria-hidden="true"
              className="absolute top-2 bottom-2 start-[11px] w-[2px] bg-white/[0.08]"
            />

            <motion.div
              aria-hidden="true"
              style={{
                scaleY: prefersReducedMotion ? 1 : lineScaleY,
                transformOrigin: 'top',
              }}
              className="absolute top-2 bottom-2 start-[11px] w-[2px] bg-brand-gradient-vertical"
            />

            <ol className="space-y-8">
              {TIMELINE_ITEMS.map((item) => (
                <motion.li
                  key={item.id}
                  initial={prefersReducedMotion ? false : { opacity: 0.35, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="relative ps-10 sm:ps-12"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-2 start-0 w-6 h-6 rounded-full border-2 grid place-items-center ${
                      item.current
                        ? 'bg-brand-gradient border-transparent shadow-md shadow-[#F20089]/40'
                        : 'bg-[#111214] border-[#FF3B9A]'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        item.current ? 'bg-white' : 'bg-[#FF3B9A]'
                      }`}
                    />
                  </span>

                  <div className="bg-[#18191C] border border-white/[0.06] rounded-2xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
                    <div className="lg:col-span-4 space-y-1">
                      <p className="text-sm font-mono font-bold text-[#FF3B9A] tabular-nums">
                        {item.period[lang]}
                      </p>
                      <p className="text-xs font-bold text-[#9CA3AF]">{item.highlight[lang]}</p>
                    </div>

                    <div className="lg:col-span-8">
                      <h4 className="text-lg sm:text-xl font-black text-[#F5F5F7] leading-snug">
                        {item.role[lang]}{' '}
                        <span className="text-[#9CA3AF] font-bold">
                          — {item.organization[lang]}
                        </span>
                      </h4>
                      <p className="mt-2.5 text-sm sm:text-base text-[#9CA3AF] leading-relaxed">
                        {item.description[lang]}
                      </p>
                    </div>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>

        {/* Dedicated Events Operations Differentiator (Upgraded with Metrics Strip & Field Command Tabs) */}
        <div id="events" className="pt-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
            <div className="lg:col-span-7">
              <p className="text-sm font-bold text-[#FF3B9A] tracking-wide mb-2">
                {UI_COPY.events.eyebrow[lang]}
              </p>
              <h3 className="text-2xl sm:text-4xl font-black text-[#F5F5F7] leading-tight text-balance">
                {UI_COPY.events.heading[lang]}
              </h3>
              <p className="mt-3 text-base text-[#9CA3AF] leading-relaxed">
                {UI_COPY.events.subtitle[lang]}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-white/[0.08] bg-[#18191C]">
                <img
                  src="/assets/webp/service-events.webp"
                  alt={UI_COPY.events.heading[lang]}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[16/10] object-cover"
                />
              </div>
            </div>
          </div>

          {/* Verified Event Operations Metrics Strip */}
          <div
            data-testid="event-ops-metrics"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/[0.06] border border-white/[0.08] rounded-2xl overflow-hidden mb-8"
          >
            {EVENT_OPS_METRICS.map((metric) => (
              <div key={metric.id} className="bg-[#18191C] p-5 flex flex-col justify-between">
                <p
                  className={`text-xl sm:text-2xl font-black text-brand-gradient tabular-nums ${
                    lang === 'en' ? 'font-mono' : ''
                  }`}
                >
                  {metric.value[lang]}
                </p>
                <div className="mt-2.5">
                  <p className="text-sm font-extrabold text-[#F5F5F7]">{metric.label[lang]}</p>
                  <p className="mt-0.5 text-xs text-[#9CA3AF] leading-relaxed">
                    {metric.detail[lang]}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Field Command Scope Tabs */}
          <div
            data-testid="event-ops-capabilities"
            className="mb-8 rounded-2xl bg-[#18191C] border border-white/[0.08] p-5 sm:p-7"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/[0.06]">
              <div>
                <p className="text-xs font-bold text-[#FF3B9A]">
                  {lang === 'ar' ? 'نطاق القيادة الميدانية' : 'On-Ground Operations Scope'}
                </p>
                <h4 className="mt-1 text-lg sm:text-xl font-black text-[#F5F5F7]">
                  {lang === 'ar'
                    ? 'كيف نُدير الفعاليات الكبرى بدون تعطّل'
                    : 'How we execute large-scale live events seamlessly'}
                </h4>
              </div>

              <div
                role="tablist"
                aria-label={lang === 'ar' ? 'محاور تشغيل الفعاليات' : 'Event operations capabilities'}
                className="flex flex-wrap items-center gap-1.5"
              >
                {EVENT_OPS_CAPABILITIES.map((cap) => {
                  const active = cap.id === activeOpsCap.id;
                  return (
                    <button
                      key={cap.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setActiveOpsCapId(cap.id);
                        playMicroSound('filter');
                      }}
                      className={`h-9 px-3.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-brand-gradient text-white shadow-sm shadow-[#F20089]/25'
                          : 'bg-[#111214] border border-white/[0.08] text-[#9CA3AF] hover:text-[#F5F5F7]'
                      }`}
                    >
                      {cap.tab[lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7">
                <h5 className="text-base sm:text-lg font-extrabold text-[#F5F5F7]">
                  {activeOpsCap.title[lang]}
                </h5>
                <p className="mt-2 text-sm text-[#9CA3AF] leading-relaxed">
                  {activeOpsCap.summary[lang]}
                </p>
                <ul className="mt-4 space-y-2.5">
                  {activeOpsCap.bullets.map((bullet, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[#D4D8E0]"
                    >
                      <Check
                        className="w-4 h-4 text-[#FF3B9A] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{bullet[lang]}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 rounded-xl bg-[#111214] border border-white/[0.06] p-5 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-[#9CA3AF]">
                    {lang === 'ar' ? 'تجهّز لفعالية أو مؤتمر قادم؟' : 'Planning an upcoming summit or expo?'}
                  </p>
                  <p className="mt-1.5 text-sm font-bold text-[#F5F5F7] leading-relaxed">
                    {lang === 'ar'
                      ? 'ابعتلي تاريخ الفعالية وحجم الحضور على واتساب لترتيب خطة التشغيل والفرق الميدانية.'
                      : 'Share your event date and expected crowd size on WhatsApp to map out floor ops and crew staffing.'}
                  </p>
                </div>

                <a
                  href={eventOpsWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="magnetic"
                  onClick={() => playMicroSound('open')}
                  className="w-full h-11 px-4 rounded-xl bg-brand-gradient hover:brightness-110 text-white font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#F20089]/20"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'ar' ? 'ناقش تشغيل فعاليتك واتساب' : 'Discuss Event Ops on WhatsApp'}
                  </span>
                </a>
              </div>
            </div>
          </div>

          {/* 4 Flagship Event Formats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {EVENTS_LIST.map((ev, index) => (
              <article
                key={ev.id}
                className="bg-[#18191C] border border-white/[0.06] hover:border-white/[0.14] transition-colors duration-200 rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs font-bold">
                    <span className="text-[#FF3B9A]">{ev.tag[lang]}</span>
                    <span dir="ltr" className="font-mono text-[#737A87] tabular-nums">
                      0{index + 1}
                    </span>
                  </div>
                  <h4 className="mt-2.5 text-xl font-black text-[#F5F5F7] leading-snug">
                    {ev.title[lang]}
                  </h4>
                  <p className="mt-1 text-xs font-semibold text-[#9CA3AF]">{ev.partner[lang]}</p>
                  <p className="mt-3 text-sm sm:text-base text-[#9CA3AF] leading-relaxed">
                    {ev.description[lang]}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
