import React, { useMemo, useState } from 'react';
import { CheckCircle2, Compass, RotateCcw } from 'lucide-react';
import type { Lang } from '../data/content';
import {
  DIAGNOSTIC_BOTTLENECKS,
  DIAGNOSTIC_BUDGETS,
  DIAGNOSTIC_GOALS,
  DIAGNOSTIC_MARKETS,
} from '../data/interactiveContent';
import {
  buildWhatsAppUrl,
  generateBrandDiagnostic,
  type DiagnosticBottleneckId,
  type DiagnosticBudgetId,
  type DiagnosticGoalId,
  type DiagnosticMarketId,
} from '../utils/conversion';
import { playMicroSound } from '../utils/sound';
import { WhatsAppIcon } from './Icons';
import { MagneticButton } from './MagneticButton';

interface BrandDiagnosticPanelProps {
  lang: Lang;
}

export const BrandDiagnosticPanel: React.FC<BrandDiagnosticPanelProps> = ({ lang }) => {
  const [goal, setGoal] = useState<DiagnosticGoalId>('sales');
  const [market, setMarket] = useState<DiagnosticMarketId>('egypt');
  const [budgetTier, setBudgetTier] = useState<DiagnosticBudgetId>('growth');
  const [bottleneck, setBottleneck] = useState<DiagnosticBottleneckId>('cpa');

  const plan = useMemo(
    () => generateBrandDiagnostic({ goal, market, budgetTier, bottleneck }, lang),
    [goal, market, budgetTier, bottleneck, lang]
  );

  const handleReset = () => {
    setGoal('sales');
    setMarket('egypt');
    setBudgetTier('growth');
    setBottleneck('cpa');
    playMicroSound('tap');
  };

  return (
    <div
      id="diagnostic"
      data-testid="brand-diagnostic-panel"
      className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
    >
      {/* Left: 3-Step Fast Brief Controls */}
      <div className="lg:col-span-6 space-y-6">
        {/* Step 1: Primary Goal */}
        <div>
          <p className="text-sm font-bold text-[#F5F5F7] mb-3">
            {lang === 'ar' ? '1. ما هدفك الأساسي خلال الـ 30 يوم القادمة؟' : '1. Primary 30-day growth goal'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {DIAGNOSTIC_GOALS.map((item) => {
              const active = goal === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setGoal(item.id);
                    playMicroSound('filter');
                  }}
                  className={`text-start p-3.5 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F20089]/12 border-[#FF3B9A] text-[#F5F5F7]'
                      : 'bg-[#111214] border-white/[0.06] text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F5F5F7]'
                  }`}
                >
                  <span className="block text-sm font-extrabold">{item.label[lang]}</span>
                  <span className="block text-xs text-[#737A87] mt-0.5">{item.hint[lang]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Target Market & Monthly Budget */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-bold text-[#F5F5F7] mb-2.5">
              {lang === 'ar' ? '2. السوق المستهدف' : '2. Target market'}
            </p>
            <div className="flex flex-col gap-2">
              {DIAGNOSTIC_MARKETS.map((m) => {
                const active = market === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setMarket(m.id);
                      playMicroSound('filter');
                    }}
                    className={`h-11 px-3.5 rounded-xl border flex items-center justify-between text-sm font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F20089]/12 border-[#FF3B9A] text-[#F5F5F7]'
                        : 'bg-[#111214] border-white/[0.06] text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F5F5F7]'
                    }`}
                  >
                    <span>{m.label[lang]}</span>
                    <span dir="ltr" className="text-[11px] font-mono text-[#737A87]">
                      {m.currencyHint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-sm font-bold text-[#F5F5F7] mb-2.5">
              {lang === 'ar' ? '3. نطاق الميزانية الشهرية' : '3. Monthly budget tier'}
            </p>
            <div className="flex flex-col gap-2">
              {DIAGNOSTIC_BUDGETS.map((b) => {
                const active = budgetTier === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setBudgetTier(b.id);
                      playMicroSound('tap');
                    }}
                    className={`h-11 px-3.5 rounded-xl border flex items-center justify-between gap-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F20089]/12 border-[#FF3B9A] text-[#F5F5F7]'
                        : 'bg-[#111214] border-white/[0.06] text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F5F5F7]'
                    }`}
                  >
                    <span className="truncate">{b.label[lang]}</span>
                    <span
                      dir={lang === 'en' ? 'ltr' : undefined}
                      className={`text-[11px] font-bold text-[#FF3B9A] whitespace-nowrap shrink-0 tabular-nums ${
                        lang === 'en' ? 'font-mono' : ''
                      }`}
                    >
                      {b.rangeByMarket[market][lang]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step 4: Biggest Bottleneck */}
        <div>
          <p className="text-sm font-bold text-[#F5F5F7] mb-2.5">
            {lang === 'ar' ? '4. أكبر تحدٍّ يواجه إعلاناتك حاليًا؟' : '4. Current biggest bottleneck'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DIAGNOSTIC_BOTTLENECKS.map((item) => {
              const active = bottleneck === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setBottleneck(item.id);
                    playMicroSound('tap');
                  }}
                  className={`text-start px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F20089]/12 border-[#FF3B9A] text-[#F5F5F7]'
                      : 'bg-[#111214] border-white/[0.06] text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F5F5F7]'
                  }`}
                >
                  {item.label[lang]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Instant 30-Day Tailored Roadmap + Structured WhatsApp Brief */}
      <div className="lg:col-span-6 rounded-2xl bg-[#111214] border border-white/[0.08] p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/[0.06]">
          <div>
            <p className="text-xs font-bold text-[#FF3B9A] inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{lang === 'ar' ? 'خارطة الإطلاق المقترحة' : 'Tailored Launch Roadmap'}</span>
            </p>
            <h3
              data-testid="diagnostic-plan-headline"
              className="mt-1 text-lg sm:text-xl font-black text-[#F5F5F7] leading-snug"
            >
              {plan.headline}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleReset}
            aria-label={lang === 'ar' ? 'إعادة ضبط التشخيص' : 'Reset diagnostic'}
            className="h-9 px-2.5 rounded-lg border border-white/[0.08] hover:border-[#FF3B9A] text-[#9CA3AF] hover:text-[#F5F5F7] inline-flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{lang === 'ar' ? 'إعادة' : 'Reset'}</span>
          </button>
        </div>

        {/* Recommended Channels + Primary KPI (Clean editorial typography, zero candy pills) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-[#18191C] border border-white/[0.06]">
            <p className="text-[11px] font-bold text-[#9CA3AF]">
              {lang === 'ar' ? 'الميزانية المقترحة' : 'Budget Scope'}
            </p>
            <p
              dir={lang === 'en' ? 'ltr' : undefined}
              className={`mt-1 text-sm sm:text-base font-black text-[#F5F5F7] tabular-nums ${
                lang === 'en' ? 'font-mono' : ''
              }`}
            >
              {plan.budgetLabel}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#18191C] border border-white/[0.06]">
            <p className="text-[11px] font-bold text-[#9CA3AF]">
              {lang === 'ar' ? 'مؤشر النجاح الرئيسي' : 'Primary KPI Focus'}
            </p>
            <p className="mt-1 text-xs sm:text-sm font-extrabold text-[#FF3B9A] leading-snug">
              {plan.primaryKpi}
            </p>
          </div>
        </div>

        <div className="text-xs sm:text-sm text-[#D4D8E0]">
          <span className="font-bold text-[#9CA3AF]">
            {lang === 'ar' ? 'القنوات الموصى بها: ' : 'Recommended Stack: '}
          </span>
          <span dir="ltr" className="font-semibold text-[#F5F5F7]">
            {plan.recommendedChannels.join(' · ')}
          </span>
        </div>

        {/* 3-Phase 30-Day Execution Plan */}
        <ol className="space-y-3 pt-1">
          {plan.roadmap.map((step, idx) => (
            <li
              key={idx}
              className="p-3.5 rounded-xl bg-[#18191C] border border-white/[0.06] flex items-start gap-3"
            >
              <CheckCircle2
                className="w-4 h-4 text-[#FF3B9A] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-bold text-[#FF3B9A] tabular-nums">
                  <span className={lang === 'en' ? 'font-mono' : ''}>{step.phase}</span> —{' '}
                  <span className="text-[#F5F5F7]">{step.title}</span>
                </p>
                <p className="mt-1 text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">
                  {step.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <MagneticButton
          href={buildWhatsAppUrl(plan.whatsAppMessage)}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="diagnostic-whatsapp-cta"
          data-cursor="magnetic"
          onClick={() => playMicroSound('open')}
          className="w-full h-13 px-6 rounded-xl bg-brand-gradient hover:brightness-110 text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-[#F20089]/25"
        >
          <WhatsAppIcon className="w-5 h-5 shrink-0" />
          <span>
            {lang === 'ar'
              ? 'ابعت الخطة الجاهزة على واتساب ونبدأ'
              : 'Send This Brief on WhatsApp'}
          </span>
        </MagneticButton>
      </div>
    </div>
  );
};
