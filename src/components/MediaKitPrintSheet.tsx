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

export interface MediaKitPagesProps {
  lang: Lang;
  mode?: 'print' | 'preview';
}

const BrandRibbonSvg: React.FC<{ height?: number; idSuffix: string }> = ({
  height = 5,
  idSuffix,
}) => (
  <svg
    aria-hidden="true"
    width="100%"
    height={height}
    viewBox={`0 0 800 ${height}`}
    preserveAspectRatio="none"
    className="block w-full rounded-full overflow-hidden"
  >
    <defs>
      <linearGradient id={`mk-grad-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#7C00FF" />
        <stop offset="52%" stopColor="#F20089" />
        <stop offset="100%" stopColor="#FF9E1B" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="800" height={height} fill={`url(#mk-grad-${idSuffix})`} />
  </svg>
);

const AccentBarVerticalSvg: React.FC<{ idSuffix: string }> = ({ idSuffix }) => (
  <svg
    aria-hidden="true"
    width="4"
    height="100%"
    viewBox="0 0 4 64"
    preserveAspectRatio="none"
    className="block shrink-0 w-1 self-stretch rounded-full"
  >
    <defs>
      <linearGradient id={`mk-vgrad-${idSuffix}`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#7C00FF" />
        <stop offset="55%" stopColor="#F20089" />
        <stop offset="100%" stopColor="#FF9E1B" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="4" height="64" rx="2" fill={`url(#mk-vgrad-${idSuffix})`} />
  </svg>
);

const PRINT_SAFE_LOGO_IDS = [
  'brand-23', // Anhager Egypt
  'brand-16', // AS International (GCC)
  'brand-17', // Nile Eagle (GCC)
  'brand-29', // Help2 (GCC)
  'brand-20', // Crazy Toys (GCC)
  'brand-19', // Gift & Toys (GCC)
  'brand-18', // 360 Ballons (GCC)
  'brand-30', // Party — Let's Party (GCC)
  'brand-01', // King Burger (Egypt)
  'brand-04', // El Sheby Patisserie (Egypt)
  'brand-14', // Woody Kitchens (Egypt)
  'brand-08', // Flavor Bakery (Egypt)
];

const FLAGSHIP_WORK_IDS = [
  'campaigns-woody',
  'campaigns-king-shawerma',
  'campaigns-el-sheby',
  'website-as-international',
];

export const MediaKitPages: React.FC<MediaKitPagesProps> = ({ lang, mode = 'print' }) => {
  const isAr = lang === 'ar';
  const idPrefix = `${mode}-${lang}`;

  const showcaseLogos = PRINT_SAFE_LOGO_IDS.map((id) =>
    CLIENT_LOGOS.find((item) => item.id === id)
  ).filter((item): item is (typeof CLIENT_LOGOS)[number] => Boolean(item));

  const gccBrandNames = CLIENT_LOGOS.filter((c) => c.region.en === 'GCC').map((c) => c.name);

  const flagshipWorks = FLAGSHIP_WORK_IDS.map((id) =>
    PORTFOLIO_WORKS.find((w) => w.id === id)
  ).filter((item): item is (typeof PORTFOLIO_WORKS)[number] => Boolean(item));

  const pageClassName =
    mode === 'print'
      ? 'mediakit-a4-page bg-white text-[#111214] relative flex flex-col justify-between'
      : 'w-[794px] h-[1123px] px-[44px] py-[34px] bg-white text-[#111214] relative flex flex-col justify-between shadow-[0_24px_80px_rgba(0,0,0,0.65)] rounded-sm overflow-hidden shrink-0';

  const fontClass = isAr ? 'font-[var(--font-ar)]' : 'font-[var(--font-en)]';

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className={`${fontClass} leading-normal text-[#111214]`}>
      {/* ==================== PAGE 1: EXECUTIVE PROFILE & PROVEN IMPACT ==================== */}
      <section className={`${pageClassName} mediakit-page-1`} data-testid={`mediakit-page-1-${mode}`}>
        <div>
          {/* Top Brand Ribbon (SVG — renders full color even if Print Backgrounds is OFF) */}
          <BrandRibbonSvg height={5} idSuffix={`${idPrefix}-p1`} />

          {/* Executive Masthead */}
          <header className="mt-5 pb-5 border-b border-[#E5E7EB] flex items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              {/* Studio Portrait */}
              <div className="w-[74px] h-[90px] rounded-xl overflow-hidden border border-[#E5E7EB] shrink-0 bg-[#141518]">
                <img
                  src="/assets/webp/hero-portrait.webp"
                  alt={UI_COPY.hero.portraitAlt[lang]}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <img
                    src="/assets/webp/brand-logo-mark.webp"
                    alt="IS"
                    className="h-5 w-auto object-contain"
                  />
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#F20089]">
                    {isAr ? 'الملف التعريفي الرسمي · MEDIA KIT' : 'EXECUTIVE MEDIA KIT · PORTFOLIO'}
                  </span>
                </div>
                <h1 className="text-[26px] font-black text-[#111214] leading-[1.1] tracking-tight">
                  {UI_COPY.brandName[lang]}
                </h1>
                <p dir="ltr" className="text-[11.5px] font-bold text-[#4B5563] mt-1 font-mono">
                  {UI_COPY.hero.roleTitle[lang]}
                </p>
                <p className="text-[10.5px] text-[#6B7280] mt-0.5">
                  {UI_COPY.hero.locationLine[lang]}
                </p>
              </div>
            </div>

            {/* Direct Contact Block */}
            <div className="border border-[#E5E7EB] rounded-xl px-3.5 py-2.5 text-[10.5px] space-y-1 shrink-0 min-w-[205px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#6B7280] font-semibold">
                  {isAr ? 'الموقع' : 'Web'}
                </span>
                <a
                  href={`https://${SOCIAL_LINKS.domain}`}
                  dir="ltr"
                  className="font-mono font-bold text-[#7C00FF]"
                >
                  {SOCIAL_LINKS.domain}
                </a>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#6B7280] font-semibold">
                  {isAr ? 'واتساب' : 'WhatsApp'}
                </span>
                <a
                  href={SOCIAL_LINKS.whatsapp}
                  dir="ltr"
                  className="font-mono font-bold text-[#111214]"
                >
                  +20 {SOCIAL_LINKS.phonePrimary}
                </a>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#6B7280] font-semibold">
                  {isAr ? 'إيميل' : 'Email'}
                </span>
                <a
                  href={`mailto:${SOCIAL_LINKS.email}`}
                  dir="ltr"
                  className="font-mono text-[10px] text-[#374151]"
                >
                  {SOCIAL_LINKS.email}
                </a>
              </div>
            </div>
          </header>

          {/* Executive Positioning Quote */}
          <section className="mt-4 flex items-stretch gap-3">
            <AccentBarVerticalSvg idSuffix={`${idPrefix}-quote`} />
            <p className="text-[12.5px] font-semibold text-[#1F2937] leading-[1.65] py-0.5">
              {UI_COPY.hero.positioning[lang]}
            </p>
          </section>

          {/* 4 Verified Performance KPI Cards */}
          <section className="mt-5">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-[11px] font-black uppercase tracking-[0.12em] text-[#7C00FF]">
                {isAr ? '01 · أرقام موثّقة من حملات فعلية' : '01 · Verified Campaign Performance'}
              </h2>
              <span className="text-[10px] font-semibold text-[#6B7280]">
                {isAr ? 'مصر · السعودية · الكويت · الخليج' : 'Egypt · KSA · Kuwait · GCC'}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {PROOF_STATS.map((stat, idx) => {
                const hasArabicSuffix = lang === 'ar' && /[\u0600-\u06FF]/.test(stat.suffix[lang]);
                return (
                  <div
                    key={stat.id}
                    className="border border-[#E5E7EB] rounded-xl p-3 flex flex-col justify-between"
                  >
                    <div>
                      <svg
                        aria-hidden="true"
                        width="32"
                        height="3"
                        viewBox="0 0 32 3"
                        className="mb-2 rounded-full"
                      >
                        <rect
                          width="32"
                          height="3"
                          rx="1.5"
                          fill={idx % 2 === 0 ? '#7C00FF' : '#F20089'}
                        />
                      </svg>
                      <p
                        dir={hasArabicSuffix ? 'rtl' : 'ltr'}
                        className={`text-[20px] font-black text-[#111214] leading-none tabular-nums ${
                          hasArabicSuffix ? '' : 'font-mono text-start'
                        }`}
                      >
                        {stat.prefix?.[lang] ?? ''}
                        <span className="font-mono">{stat.target}</span>
                        <span
                          className={
                            hasArabicSuffix ? 'text-[14px] font-extrabold ms-1' : 'font-mono'
                          }
                        >
                          {stat.suffix[lang]}
                        </span>
                      </p>
                      <p className="text-[10.5px] font-extrabold text-[#F20089] mt-1.5 leading-tight">
                        {stat.label[lang]}
                      </p>
                    </div>
                    <p className="text-[9.5px] text-[#4B5563] mt-1.5 leading-[1.45]">
                      {stat.detail[lang]}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Visual Client Logo Grid (40+ Brands across Egypt & GCC) */}
          <section className="mt-5">
            <div className="flex items-baseline justify-between mb-2.5">
              <h2 className="text-[11px] font-black uppercase tracking-[0.12em] text-[#7C00FF]">
                {isAr ? '02 · محفظة +40 براند في مصر والخليج' : '02 · 40+ Brand Portfolio (Egypt & GCC)'}
              </h2>
              <span className="text-[9.5px] font-bold text-[#4B5563]">
                {isAr
                  ? '32+ براند في مصر · 8 براندات في الخليج'
                  : '32+ Egypt Brands · 8 GCC Partners'}
              </span>
            </div>

            <div className="border border-[#E5E7EB] rounded-xl p-3">
              <div className="grid grid-cols-6 gap-2.5">
                {showcaseLogos.map((logo) => (
                  <div
                    key={logo.id}
                    className="h-[46px] rounded-lg border border-[#F1F3F5] px-2 py-1.5 flex items-center justify-center bg-white"
                  >
                    <img
                      src={logo.image}
                      alt={logo.name}
                      className="max-h-[30px] max-w-[92%] object-contain"
                    />
                  </div>
                ))}
              </div>
              <div className="mt-2.5 pt-2 border-t border-[#F1F3F5] flex items-center justify-between gap-3 text-[9.5px]">
                <span className="font-extrabold text-[#7C00FF] shrink-0">
                  {isAr ? 'شركاء الخليج (GCC):' : 'GCC Partners:'}
                </span>
                <span dir="ltr" className="text-[#4B5563] font-medium truncate">
                  {gccBrandNames.join(' · ')}
                </span>
              </div>
            </div>
          </section>

          {/* 4 Flagship Verified Case Studies with Real Visual Thumbnails */}
          <section className="mt-5">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-[11px] font-black uppercase tracking-[0.12em] text-[#7C00FF]">
                {isAr ? '03 · دراسات حالة مختارة بالنتائج' : '03 · Flagship Verified Case Studies'}
              </h2>
              <span className="text-[9.5px] text-[#6B7280]">
                {isAr
                  ? 'المعرض الكامل (26 نموذج) متاح على islamsaeid.me'
                  : 'Full 26-project interactive showcase at islamsaeid.me'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {flagshipWorks.map((work) => (
                <div
                  key={work.id}
                  className="border border-[#E5E7EB] rounded-xl p-2.5 flex items-start gap-3"
                >
                  <div className="w-[82px] h-[64px] rounded-lg overflow-hidden border border-[#E5E7EB] shrink-0 bg-[#141518]">
                    <img
                      src={work.image}
                      alt={work.client[lang]}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <p className="text-[11px] font-black text-[#111214] truncate">
                        {work.client[lang]}
                      </p>
                      <span className="text-[9px] font-bold text-[#6B7280] shrink-0">
                        {work.market[lang]}
                      </span>
                    </div>
                    <p className="text-[10px] font-extrabold text-[#F20089] mt-0.5 leading-[1.35]">
                      {work.metric[lang]}
                    </p>
                    <p className="text-[9.5px] text-[#4B5563] mt-1 leading-[1.35] line-clamp-2">
                      {work.summary[lang]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Page 1 Footer */}
        <footer className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between text-[9.5px] text-[#6B7280]">
          <span className="font-semibold text-[#111214]">
            {UI_COPY.brandName[lang]} — {isAr ? 'ملف تعريفي رسمي' : 'Executive Media Kit'}
          </span>
          <span dir="ltr" className="font-mono font-bold text-[#7C00FF]">
            {SOCIAL_LINKS.domain} · 01 / 02
          </span>
        </footer>
      </section>

      {/* ==================== PAGE 2: CAPABILITIES, TIMELINE, EVENTS & BOOKING ==================== */}
      <section className={`${pageClassName} mediakit-page-2`} data-testid={`mediakit-page-2-${mode}`}>
        <div>
          <BrandRibbonSvg height={4} idSuffix={`${idPrefix}-p2`} />

          {/* 08 Integrated Capabilities */}
          <section className="mt-2.5">
            <h2 className="text-[10px] font-black uppercase tracking-[0.12em] text-[#7C00FF] mb-1.5">
              {isAr ? '04 · منظومة الخدمات المتكاملة (08 تخصصات)' : '04 · 08 Integrated Growth Capabilities'}
            </h2>
            <div className="grid grid-cols-2 gap-1.5">
              {SERVICES.map((svc) => (
                <div
                  key={svc.id}
                  className="border border-[#E5E7EB] rounded-lg px-2.5 py-1 flex items-start gap-2"
                >
                  <span
                    dir="ltr"
                    className="font-mono text-[9.5px] font-black text-[#F20089] shrink-0 mt-0.5"
                  >
                    {svc.number}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[9.8px] font-extrabold text-[#111214] leading-tight">
                      {svc.title[lang]}
                    </p>
                    <p className="text-[8.4px] text-[#4B5563] mt-0.5 leading-[1.28] line-clamp-2">
                      {svc.description[lang]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Career Progression (2021 — Present) */}
          <section className="mt-2.5">
            <h2 className="text-[10px] font-black uppercase tracking-[0.12em] text-[#7C00FF] mb-1">
              {isAr ? '05 · المسار المهني (2021 — الآن)' : '05 · Career Progression (2021 — Present)'}
            </h2>
            <div className="space-y-1">
              {TIMELINE_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="border border-[#E5E7EB] rounded-lg px-2.5 py-1 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[9.8px] font-black text-[#111214] leading-tight">
                      {item.role[lang]}{' '}
                      <span className="font-semibold text-[#4B5563]">
                        — {item.organization[lang]}
                      </span>
                    </p>
                    <p className="text-[8.4px] text-[#4B5563] mt-0.5 leading-[1.28] line-clamp-2">
                      {item.description[lang]}
                    </p>
                  </div>
                  <div className="text-end shrink-0">
                    <p
                      className={`text-[9px] font-extrabold text-[#F20089] tabular-nums ${
                        lang === 'en' ? 'font-mono' : ''
                      }`}
                    >
                      {item.period[lang]}
                    </p>
                    <p className="text-[8.4px] font-semibold text-[#6B7280] mt-0.5">
                      {item.highlight[lang]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Event Operations Leadership */}
          <section className="mt-2.5">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-[10px] font-black uppercase tracking-[0.12em] text-[#7C00FF]">
                {isAr
                  ? '06 · قيادة تشغيل وإنتاج الفعاليات الكبرى'
                  : '06 · Nationwide Event Operations & Production'}
              </h2>
              <span className="text-[8.5px] font-semibold text-[#6B7280]">
                {isAr ? 'Eventocity ووكالات شريكة · 2022 — الآن' : 'Eventocity & Partners · 2022 — Present'}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 mb-1.5">
              {EVENT_OPS_METRICS.map((m) => (
                <div key={m.id} className="border border-[#E5E7EB] rounded-lg px-2 py-1">
                  <p
                    className={`text-[10px] font-black text-[#111214] tabular-nums leading-tight ${
                      lang === 'en' ? 'font-mono' : ''
                    }`}
                  >
                    {m.value[lang]}
                  </p>
                  <p className="text-[8px] font-bold text-[#4B5563] mt-0.5 leading-tight">
                    {m.label[lang]}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {EVENTS_LIST.map((ev) => (
                <div key={ev.id} className="border border-[#E5E7EB] rounded-lg px-2.5 py-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[9.2px] font-black text-[#111214] truncate">
                      {ev.title[lang]}
                    </p>
                    <span className="text-[8px] font-bold text-[#F20089] shrink-0">
                      {ev.partner[lang]}
                    </span>
                  </div>
                  <p className="text-[8.2px] text-[#4B5563] mt-0.5 leading-[1.28] line-clamp-2">
                    {ev.description[lang]}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Certifications & Daily Stack */}
          <section className="mt-2.5 grid grid-cols-2 gap-2">
            <div className="border border-[#E5E7EB] rounded-lg px-2.5 py-1.5">
              <h3 className="text-[9.2px] font-black text-[#111214] mb-1">
                {UI_COPY.credentials.certsTitle[lang]}
              </h3>
              <ul className="space-y-0.5 text-[8.4px] text-[#374151] leading-snug">
                {CERTIFICATIONS.map((c, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-[#F20089] font-black">•</span>
                    <span>{c[lang]}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-[#E5E7EB] rounded-lg px-2.5 py-1.5">
              <h3 className="text-[9.2px] font-black text-[#111214] mb-1">
                {UI_COPY.credentials.toolsTitle[lang]}
              </h3>
              <div className="flex flex-wrap gap-1" dir="ltr">
                {DAILY_TOOLS.map((tool) => (
                  <span
                    key={tool}
                    className="text-[8.2px] font-semibold text-[#1F2937] border border-[#E5E7EB] rounded px-1.5 py-0.5"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Direct Booking Callout + Page 2 Footer */}
        <div>
          <div className="border-2 border-[#7C00FF] rounded-xl px-3.5 py-2 flex items-center justify-between gap-4 mb-2">
            <div>
              <p className="text-[10.5px] font-black text-[#111214]">
                {isAr
                  ? 'جاهز نكبّر مبيعات براندك؟ تواصل مباشرة لبدء خطة الإطلاق:'
                  : 'Ready to scale your brand? Connect directly to launch your growth plan:'}
              </p>
              <p dir="ltr" className="font-mono text-[9.2px] text-[#374151] mt-0.5">
                WhatsApp: <strong className="text-[#111214]">wa.me/201021252183</strong> · Email:{' '}
                <strong className="text-[#111214]">{SOCIAL_LINKS.email}</strong>
              </p>
            </div>
            <div className="text-end shrink-0">
              <p className="text-[8px] font-bold uppercase tracking-wider text-[#F20089]">
                {isAr ? 'المعرض التفاعلي' : 'LIVE PORTFOLIO'}
              </p>
              <a
                href={`https://${SOCIAL_LINKS.domain}`}
                dir="ltr"
                className="font-mono text-[10.5px] font-black text-[#7C00FF]"
              >
                https://{SOCIAL_LINKS.domain}
              </a>
            </div>
          </div>

          <footer className="pt-1.5 border-t border-[#E5E7EB] flex items-center justify-between text-[8.8px] text-[#6B7280]">
            <span className="font-semibold text-[#111214]">
              {UI_COPY.brandName[lang]} — {UI_COPY.hero.roleTitle[lang]}
            </span>
            <span dir="ltr" className="font-mono font-bold text-[#7C00FF]">
              {SOCIAL_LINKS.domain} · 02 / 02
            </span>
          </footer>
        </div>
      </section>
    </div>
  );
};

interface MediaKitPrintSheetProps {
  lang: Lang;
}

export const MediaKitPrintSheet: React.FC<MediaKitPrintSheetProps> = ({ lang }) => {
  return (
    <article
      data-testid="media-kit-print-sheet"
      className="hidden print:block bg-white text-[#111214] p-0 m-0"
    >
      <MediaKitPages lang={lang} mode="print" />
    </article>
  );
};
