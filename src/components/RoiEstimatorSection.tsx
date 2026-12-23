import React, { useMemo, useState } from 'react';
import { Calculator, Compass } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/content';
import { ROI_INDUSTRIES } from '../data/interactiveContent';
import {
  buildWhatsAppUrl,
  estimateCampaignRoi,
  formatMoneyCompact,
  getContextualWhatsAppMessage,
  type RoiCurrency,
  type RoiIndustryId,
} from '../utils/conversion';
import { playMicroSound } from '../utils/sound';
import { BrandDiagnosticPanel } from './BrandDiagnosticPanel';
import { WhatsAppIcon } from './Icons';
import { MagneticButton } from './MagneticButton';

interface RoiEstimatorSectionProps {
  lang: Lang;
}

type ConversionTab = 'diagnostic' | 'roi';

const CURRENCY_CONFIG: Record<
  RoiCurrency,
  { min: number; max: number; step: number; defaultVal: number; presets: number[] }
> = {
  EGP: { min: 15000, max: 200000, step: 5000, defaultVal: 50000, presets: [15000, 50000, 100000, 150000] },
  SAR: { min: 2000, max: 40000, step: 1000, defaultVal: 10000, presets: [3000, 10000, 20000, 35000] },
  USD: { min: 500, max: 10000, step: 250, defaultVal: 2500, presets: [1000, 2500, 5000, 10000] },
};

export const RoiEstimatorSection: React.FC<RoiEstimatorSectionProps> = ({ lang }) => {
  const [activeTab, setActiveTab] = useState<ConversionTab>('diagnostic');
  const [industry, setIndustry] = useState<RoiIndustryId>('ecommerce');
  const [currency, setCurrency] = useState<RoiCurrency>('EGP');
  const [budget, setBudget] = useState<number>(CURRENCY_CONFIG.EGP.defaultVal);

  const cfg = CURRENCY_CONFIG[currency];

  const estimate = useMemo(
    () => estimateCampaignRoi(industry, budget, currency),
    [industry, budget, currency]
  );

  const industryObj = ROI_INDUSTRIES.find((i) => i.id === industry) ?? ROI_INDUSTRIES[0];

  const budgetDisplay = formatMoneyCompact(estimate.monthlyBudget, currency, lang);
  const revenueRangeDisplay = `${formatMoneyCompact(estimate.minRevenue, currency, lang)} – ${formatMoneyCompact(estimate.maxRevenue, currency, lang)}`;

  const whatsAppMessage = getContextualWhatsAppMessage(lang, {
    source: 'roi',
    customDetail:
      lang === 'ar'
        ? `مجال (${industryObj.label.ar}) بميزانية ${budgetDisplay} شهرياً وتوقع عائد ${estimate.minRoas}x–${estimate.maxRoas}x (${revenueRangeDisplay})`
        : `${industryObj.label.en} at ${budgetDisplay}/mo targeting ${estimate.minRoas}x–${estimate.maxRoas}x ROAS (${revenueRangeDisplay})`,
  });

  const handleCurrencyChange = (nextCurrency: RoiCurrency) => {
    setCurrency(nextCurrency);
    setBudget(CURRENCY_CONFIG[nextCurrency].defaultVal);
    playMicroSound('filter');
  };

  return (
    <section
      id="roi-estimator"
      data-testid="roi-estimator-section"
      className="py-16 lg:py-20 border-b border-white/[0.06]"
    >
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
        <div className="rounded-3xl bg-[#18191C] border border-white/[0.08] p-6 sm:p-9 lg:p-11">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-7 border-b border-white/[0.06]">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2.5 text-sm font-bold text-[#FF3B9A] mb-2">
                <span dir="ltr" className="font-mono text-[#FF3B9A] tabular-nums">
                  {UI_COPY.sections.roi}
                </span>
                <span aria-hidden="true" className="text-[#343944]">
                  /
                </span>
                {activeTab === 'diagnostic' ? (
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {activeTab === 'diagnostic'
                    ? lang === 'ar'
                      ? 'تشخيص البراند وبناء البريف (30 ثانية)'
                      : '30-Second Brand Diagnostic & Brief Builder'
                    : lang === 'ar'
                      ? 'حاسبة العائد السريعة (Quick ROI Estimator)'
                      : 'Quick ROI & ROAS Estimator'}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#F5F5F7] leading-tight text-balance">
                {activeTab === 'diagnostic'
                  ? lang === 'ar'
                    ? 'شخّص وضع براندك واستلم خطة 30 يوم جاهزة'
                    : 'Diagnose your funnel & get a 30-day launch plan'
                  : lang === 'ar'
                    ? 'احسب العائد المتوقع لميزانيتك في 10 ثواني'
                    : 'Forecast your monthly return in 10 seconds'}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#9CA3AF] leading-relaxed">
                {activeTab === 'diagnostic'
                  ? lang === 'ar'
                    ? 'جاوب 4 اختيارات سريعة عن هدفك وسوقك وميزانيتك، وهنجهّزلك خطة إطلاق عملية ورسالة واتساب منظّمة.'
                    : 'Answer 4 quick questions on your goal, market, and spend to generate a structured 30-day roadmap and WhatsApp brief.'
                  : lang === 'ar'
                    ? 'اختار مجالك وميزانيتك الشهرية وشوف تصور أولي واقعي بناءً على متوسطات السوق في مصر والخليج.'
                    : 'Pick your industry and monthly ad spend to see a realistic Egypt & GCC benchmark forecast.'}
              </p>
            </div>

            {/* Unified Conversion Mode Switcher */}
            <div
              role="tablist"
              aria-label={lang === 'ar' ? 'أدوات تخطيط الحملة' : 'Campaign planning tools'}
              className="inline-flex items-center gap-1.5 bg-[#111214] border border-white/[0.08] p-1 rounded-xl self-start lg:self-auto"
            >
              <button
                type="button"
                role="tab"
                data-testid="tab-brand-diagnostic"
                aria-selected={activeTab === 'diagnostic'}
                onClick={() => {
                  setActiveTab('diagnostic');
                  playMicroSound('filter');
                }}
                className={`h-10 px-4 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'diagnostic'
                    ? 'bg-brand-gradient text-white shadow-sm shadow-[#F20089]/25'
                    : 'text-[#9CA3AF] hover:text-[#F5F5F7]'
                }`}
              >
                <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{lang === 'ar' ? 'تشخيص البراند' : 'Brand Diagnostic'}</span>
              </button>

              <button
                type="button"
                role="tab"
                data-testid="tab-roi-estimator"
                aria-selected={activeTab === 'roi'}
                onClick={() => {
                  setActiveTab('roi');
                  playMicroSound('filter');
                }}
                className={`h-10 px-4 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'roi'
                    ? 'bg-brand-gradient text-white shadow-sm shadow-[#F20089]/25'
                    : 'text-[#9CA3AF] hover:text-[#F5F5F7]'
                }`}
              >
                <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{lang === 'ar' ? 'حاسبة العائد ROAS' : 'ROI Estimator'}</span>
              </button>
            </div>
          </div>

          {activeTab === 'diagnostic' ? (
            <BrandDiagnosticPanel lang={lang} />
          ) : (
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Controls Column */}
              <div className="lg:col-span-6 space-y-7">
                {/* Market Currency Selector */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-bold text-[#F5F5F7]">
                    {lang === 'ar' ? 'العملة والسوق' : 'Currency & market'}
                  </p>
                  <div
                    role="group"
                    aria-label={lang === 'ar' ? 'العملة والسوق' : 'Currency and market'}
                    className="inline-flex items-center gap-1.5 bg-[#111214] border border-white/[0.08] p-1 rounded-xl"
                  >
                    {(['EGP', 'SAR', 'USD'] as RoiCurrency[]).map((cur) => {
                      const active = currency === cur;
                      return (
                        <button
                          key={cur}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleCurrencyChange(cur)}
                          className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                            active
                              ? 'bg-brand-gradient text-white shadow-sm shadow-[#F20089]/25'
                              : 'text-[#9CA3AF] hover:text-[#F5F5F7]'
                          }`}
                        >
                          {cur}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Industry Selector */}
                <div>
                  <p className="text-sm font-bold text-[#F5F5F7] mb-3">
                    {lang === 'ar' ? '1. اختر مجال نشاطك' : '1. Choose your industry'}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {ROI_INDUSTRIES.map((ind) => {
                      const active = ind.id === industry;
                      return (
                        <button
                          key={ind.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setIndustry(ind.id);
                            playMicroSound('filter');
                          }}
                          className={`text-start p-3.5 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#F20089]/12 border-[#FF3B9A] text-[#F5F5F7]'
                              : 'bg-[#111214] border-white/[0.06] text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F5F5F7]'
                          }`}
                        >
                          <span className="block text-sm font-extrabold">{ind.label[lang]}</span>
                          <span className="block text-xs text-[#737A87] mt-0.5">{ind.hint[lang]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Monthly Ad Budget Slider + Presets */}
                <div>
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <label htmlFor="roi-budget-slider" className="text-sm font-bold text-[#F5F5F7]">
                      {lang === 'ar' ? '2. ميزانيتك الإعلانية الشهرية' : '2. Monthly ad budget'}
                    </label>
                    <span
                      data-testid="roi-budget-display"
                      dir="ltr"
                      className="text-lg font-black font-mono text-[#FF3B9A] tabular-nums"
                    >
                      {budgetDisplay}
                    </span>
                  </div>

                  <input
                    id="roi-budget-slider"
                    type="range"
                    min={cfg.min}
                    max={cfg.max}
                    step={cfg.step}
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full h-2 rounded-lg accent-[#F20089] cursor-pointer"
                  />

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {cfg.presets.map((preset) => {
                      const active = budget === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setBudget(preset);
                            playMicroSound('tap');
                          }}
                          className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                            active
                              ? 'bg-brand-gradient text-white shadow-sm shadow-[#F20089]/25'
                              : 'bg-[#111214] border border-white/[0.08] text-[#9CA3AF] hover:text-[#F5F5F7]'
                          }`}
                        >
                          {formatMoneyCompact(preset, currency, lang)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Live Projected Output Column */}
              <div className="lg:col-span-6 rounded-2xl bg-[#111214] border border-white/[0.08] p-6 sm:p-7 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#18191C] border border-white/[0.06]">
                    <p className="text-xs font-bold text-[#9CA3AF]">
                      {lang === 'ar' ? 'العائد التقديري (ROAS)' : 'Target ROAS Range'}
                    </p>
                    <p
                      data-testid="roi-roas-output"
                      dir="ltr"
                      className={`mt-2 text-xl xl:text-2xl font-black font-mono text-brand-gradient tabular-nums whitespace-nowrap ${
                        lang === 'ar' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {estimate.minRoas}x – {estimate.maxRoas}x
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#18191C] border border-white/[0.06]">
                    <p className="text-xs font-bold text-[#9CA3AF]">
                      {lang === 'ar' ? 'العملاء / الطلبات المتوقعة' : 'Est. Monthly Demand'}
                    </p>
                    <p
                      dir="ltr"
                      className={`mt-2 text-xl xl:text-2xl font-black font-mono text-[#F5F5F7] tabular-nums whitespace-nowrap ${
                        lang === 'ar' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {estimate.estimatedLeadsMin.toLocaleString('en-US')} –{' '}
                      {estimate.estimatedLeadsMax.toLocaleString('en-US')}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#18191C] border border-[#FF3B9A]/35">
                  <p className="text-xs font-bold text-[#FF3B9A]">
                    {lang === 'ar' ? 'تصور المبيعات الشهرية المحتملة' : 'Projected Monthly Revenue Range'}
                  </p>
                  <p
                    data-testid="roi-revenue-output"
                    className="mt-1.5 text-xl sm:text-2xl font-black font-mono text-[#F5F5F7] tabular-nums flex items-baseline flex-wrap gap-2"
                  >
                    <bdi>{formatMoneyCompact(estimate.minRevenue, currency, lang)}</bdi>
                    <span className="text-[#9CA3AF]">–</span>
                    <bdi>{formatMoneyCompact(estimate.maxRevenue, currency, lang)}</bdi>
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold text-[#9CA3AF] mb-2">
                    {lang === 'ar' ? 'توزيع الميزانية المقترح' : 'Recommended Budget Split'}
                  </p>
                  <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#18191C]">
                    <div
                      className="bg-[#7C00FF]"
                      style={{ width: `${estimate.budgetSplit.acquisition}%` }}
                    />
                    <div
                      className="bg-[#F20089]"
                      style={{ width: `${estimate.budgetSplit.retargeting}%` }}
                    />
                    <div
                      className="bg-[#FF9E1B]"
                      style={{ width: `${estimate.budgetSplit.testing}%` }}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#9CA3AF]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#7C00FF]" aria-hidden="true" />
                      {lang === 'ar'
                        ? `استحواذ ${estimate.budgetSplit.acquisition}%`
                        : `Acquisition ${estimate.budgetSplit.acquisition}%`}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#F20089]" aria-hidden="true" />
                      {lang === 'ar'
                        ? `إعادة استهداف ${estimate.budgetSplit.retargeting}%`
                        : `Retargeting ${estimate.budgetSplit.retargeting}%`}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#FF9E1B]" aria-hidden="true" />
                      {lang === 'ar'
                        ? `اختبار إبداعي ${estimate.budgetSplit.testing}%`
                        : `Creative Testing ${estimate.budgetSplit.testing}%`}
                    </span>
                  </div>
                </div>

                <MagneticButton
                  href={buildWhatsAppUrl(whatsAppMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="magnetic"
                  onClick={() => playMicroSound('open')}
                  className="w-full h-13 px-6 rounded-xl bg-brand-gradient hover:brightness-110 text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-[#F20089]/25"
                >
                  <WhatsAppIcon className="w-5 h-5 shrink-0" />
                  <span>
                    {lang === 'ar'
                      ? 'ابعتلي الرقم ده على واتساب ونبني الخطة'
                      : 'Send This Estimate on WhatsApp'}
                  </span>
                </MagneticButton>

                <p className="text-[11px] text-[#737A87] leading-relaxed">
                  {lang === 'ar'
                    ? '* أرقام استرشادية بناءً على متوسطات السوق وتعتمد فعلياً على جودة العرض، الصفحة، والمحتوى الإعلاني.'
                    : '* Indicative market benchmarks; actual performance depends on offer strength, landing experience, and creative velocity.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
