import React from 'react';
import {
  CERTIFICATIONS,
  CLIENT_LOGOS,
  DAILY_TOOLS,
  EVENTS_LIST,
  PORTFOLIO_WORKS,
  PROOF_STATS,
  SERVICES,
  SOCIAL_LINKS,
  TIMELINE_ITEMS,
  UI_COPY,
  type Lang,
} from '../data/content';
import { EVENT_OPS_METRICS } from '../data/interactiveContent';

interface MediaKitPrintSheetProps {
  lang: Lang;
}

export const MediaKitPrintSheet: React.FC<MediaKitPrintSheetProps> = ({ lang }) => {
  const isAr = lang === 'ar';
  const gccBrands = CLIENT_LOGOS.filter((c) => c.region.en === 'GCC').map((c) => c.name);
  const egyptHighlights = CLIENT_LOGOS.filter((c) => c.region.en === 'Egypt')
    .slice(0, 14)
    .map((c) => c.name);
  const flagshipWorks = PORTFOLIO_WORKS.slice(0, 4);

  return (
    <article
      data-testid="media-kit-print-sheet"
      dir={isAr ? 'rtl' : 'ltr'}
      className="hidden print:block bg-white text-[#111214] p-0 m-0 leading-relaxed"
    >
      {/* Page 1: Executive Identity, Verified Numbers, Markets & Services */}
      <div className="print-page">
        {/* Top Brand Accent Bar */}
        <div className="h-1.5 w-full bg-brand-gradient-horizontal mb-5" />

        <header className="flex items-start justify-between gap-6 pb-5 border-b border-neutral-200">
          <div className="flex items-center gap-4">
            <img
              src="/assets/webp/brand-logo-mark.webp"
              alt="Islam Saeid"
              className="h-12 w-auto object-contain"
            />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#F20089]">
                {isAr ? 'ملف تعريفي رسمي · MEDIA KIT' : 'EXECUTIVE MEDIA KIT & PORTFOLIO PROFILE'}
              </p>
              <h1 className="text-2xl font-black text-[#111214] leading-tight">
                {UI_COPY.brandName[lang]}
              </h1>
              <p dir="ltr" className="text-xs font-mono font-bold text-neutral-600">
                {UI_COPY.hero.roleTitle[lang]}
              </p>
            </div>
          </div>

          <div className="text-xs text-neutral-700 space-y-0.5 text-end">
            <p dir="ltr" className="font-mono font-bold text-[#111214]">
              {SOCIAL_LINKS.domain}
            </p>
            <p dir="ltr" className="font-mono">
              WhatsApp: +20 {SOCIAL_LINKS.phonePrimary}
            </p>
            <p dir="ltr" className="font-mono">
              {SOCIAL_LINKS.email}
            </p>
            <p className="text-neutral-500">{UI_COPY.hero.locationLine[lang]}</p>
          </div>
        </header>

        {/* Executive Positioning */}
        <section className="mt-5">
          <p className="text-sm text-neutral-800 font-semibold leading-relaxed">
            {UI_COPY.hero.positioning[lang]}
          </p>
        </section>

        {/* 4 Verified Performance Metrics */}
        <section className="mt-5">
          <h2 className="text-xs font-black uppercase tracking-wider text-[#7C00FF] mb-2.5">
            {isAr ? 'أرقام ونتائج موثّقة من حملات فعلية' : 'Verified Campaign Performance'}
          </h2>
          <div className="grid grid-cols-4 gap-3">
            {PROOF_STATS.map((stat) => (
              <div
                key={stat.id}
                className="border border-neutral-200 rounded-lg p-3 bg-neutral-50"
              >
                <p dir="ltr" className="text-lg font-black font-mono text-[#111214] tabular-nums">
                  {stat.prefix?.[lang] ?? ''}
                  {stat.target}
                  {stat.suffix[lang]}
                </p>
                <p className="text-[11px] font-extrabold text-[#F20089] mt-0.5">
                  {stat.label[lang]}
                </p>
                <p className="text-[10px] text-neutral-600 mt-1 leading-snug">
                  {stat.detail[lang]}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 40+ Brand Footprint (Egypt & GCC) */}
        <section className="mt-5 border border-neutral-200 rounded-lg p-3.5">
          <h2 className="text-xs font-black text-[#111214] mb-2">
            {UI_COPY.proof.clientsLead[lang]}
          </h2>
          <div className="grid grid-cols-2 gap-4 text-[11px]">
            <div>
              <p className="font-bold text-[#7C00FF] mb-1">
                {isAr ? 'عملاء الخليج (GCC):' : 'GCC Client Partners:'}
              </p>
              <p dir="ltr" className="text-neutral-700 leading-relaxed">
                {gccBrands.join(' · ')}
              </p>
            </div>
            <div>
              <p className="font-bold text-[#F20089] mb-1">
                {isAr ? 'مختارات عملاء مصر:' : 'Selected Egypt Partners:'}
              </p>
              <p dir="ltr" className="text-neutral-700 leading-relaxed">
                {egyptHighlights.join(' · ')}
              </p>
            </div>
          </div>
        </section>

        {/* 08 Integrated Capabilities */}
        <section className="mt-5">
          <h2 className="text-xs font-black uppercase tracking-wider text-[#7C00FF] mb-2.5">
            {UI_COPY.services.heading[lang]}
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {SERVICES.map((svc) => (
              <div key={svc.id} className="border border-neutral-200 rounded-lg p-2.5">
                <p className="text-xs font-extrabold text-[#111214]">
                  <span dir="ltr" className="font-mono text-[#F20089] me-1.5">
                    {svc.number}
                  </span>
                  {svc.title[lang]}
                </p>
                <p className="text-[10.5px] text-neutral-600 mt-0.5 leading-snug">
                  {svc.description[lang]}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Flagship Case Proof Summary */}
        <section className="mt-5">
          <h2 className="text-xs font-black uppercase tracking-wider text-[#7C00FF] mb-2">
            {isAr ? 'أبرز دراسات الحالة الموثّقة' : 'Flagship Case Study Proof'}
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {flagshipWorks.map((work) => (
              <div key={work.id} className="border border-neutral-200 rounded-lg p-2.5">
                <p className="text-xs font-extrabold text-[#111214]">
                  {work.client[lang]}{' '}
                  <span className="font-normal text-neutral-500">· {work.market[lang]}</span>
                </p>
                <p className="text-[11px] font-bold text-[#F20089] mt-0.5">{work.metric[lang]}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Page 2: Career Timeline, Event Operations, Credentials & Direct Contact */}
      <div className="print-page print-page-break">
        <div className="h-1 w-full bg-brand-gradient-horizontal mb-5" />

        {/* Career Progression */}
        <section>
          <h2 className="text-xs font-black uppercase tracking-wider text-[#7C00FF] mb-3">
            {UI_COPY.journey.timelineHeading[lang]}
          </h2>
          <div className="space-y-2.5">
            {TIMELINE_ITEMS.map((item) => (
              <div
                key={item.id}
                className="border border-neutral-200 rounded-lg p-3 flex items-start justify-between gap-4"
              >
                <div className="flex-1">
                  <p className="text-xs font-black text-[#111214]">
                    {item.role[lang]}{' '}
                    <span className="font-semibold text-neutral-600">
                      — {item.organization[lang]}
                    </span>
                  </p>
                  <p className="text-[11px] text-neutral-700 mt-1 leading-snug">
                    {item.description[lang]}
                  </p>
                </div>
                <div className="text-end shrink-0">
                  <p
                    className={`text-[10.5px] font-bold text-[#F20089] tabular-nums ${
                      lang === 'en' ? 'font-mono' : ''
                    }`}
                  >
                    {item.period[lang]}
                  </p>
                  <p className="text-[10px] font-semibold text-neutral-500 mt-0.5">
                    {item.highlight[lang]}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Event Operations Differentiator */}
        <section className="mt-5">
          <h2 className="text-xs font-black uppercase tracking-wider text-[#7C00FF] mb-2">
            {UI_COPY.events.heading[lang]}
          </h2>
          <div className="grid grid-cols-4 gap-2 mb-3">
            {EVENT_OPS_METRICS.map((m) => (
              <div key={m.id} className="border border-neutral-200 rounded-lg p-2.5 bg-neutral-50">
                <p
                  className={`text-xs font-black text-[#111214] tabular-nums ${
                    lang === 'en' ? 'font-mono' : ''
                  }`}
                >
                  {m.value[lang]}
                </p>
                <p className="text-[10px] font-bold text-neutral-700 mt-0.5">{m.label[lang]}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {EVENTS_LIST.map((ev) => (
              <div key={ev.id} className="border border-neutral-200 rounded-lg p-2.5">
                <p className="text-xs font-extrabold text-[#111214]">{ev.title[lang]}</p>
                <p className="text-[10px] font-bold text-[#F20089]">{ev.partner[lang]}</p>
                <p className="text-[10.5px] text-neutral-600 mt-0.5 leading-snug">
                  {ev.description[lang]}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Certifications & Daily Performance Stack */}
        <section className="mt-5 grid grid-cols-2 gap-4">
          <div className="border border-neutral-200 rounded-lg p-3">
            <h3 className="text-xs font-black text-[#111214] mb-2">
              {UI_COPY.credentials.certsTitle[lang]}
            </h3>
            <ul className="space-y-1 text-[10.5px] text-neutral-700">
              {CERTIFICATIONS.map((c, idx) => (
                <li key={idx}>• {c[lang]}</li>
              ))}
            </ul>
          </div>
          <div className="border border-neutral-200 rounded-lg p-3">
            <h3 className="text-xs font-black text-[#111214] mb-2">
              {UI_COPY.credentials.toolsTitle[lang]}
            </h3>
            <p dir="ltr" className="text-[11px] text-neutral-700 leading-relaxed font-medium">
              {DAILY_TOOLS.join(' · ')}
            </p>
          </div>
        </section>

        {/* Direct Conversion Footer */}
        <footer className="mt-6 pt-4 border-t border-neutral-300 flex items-center justify-between text-xs">
          <div>
            <p className="font-black text-[#111214]">
              {isAr ? 'جاهز نبدأ حملة براندك؟ تواصل مباشرة:' : 'Ready to scale your brand? Connect directly:'}
            </p>
            <p dir="ltr" className="font-mono text-neutral-700 mt-0.5">
              WhatsApp: https://wa.me/201021252183 · Email: {SOCIAL_LINKS.email}
            </p>
          </div>
          <p dir="ltr" className="font-mono font-bold text-[#7C00FF]">
            https://{SOCIAL_LINKS.domain}
          </p>
        </footer>
      </div>
    </article>
  );
};
