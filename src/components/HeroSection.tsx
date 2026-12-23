import React from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ArrowDownLeft, ArrowDownRight, FileText, GraduationCap } from 'lucide-react';
import { SOCIAL_LINKS, UI_COPY, type Lang } from '../data/content';
import {
  buildWhatsAppUrl,
  getAvailabilityText,
  getContextualWhatsAppMessage,
} from '../utils/conversion';
import { playMicroSound } from '../utils/sound';
import { FacebookIcon, InstagramIcon, LinkedInIcon, WhatsAppIcon } from './Icons';
import { MagneticButton } from './MagneticButton';

interface HeroSectionProps {
  lang: Lang;
  onDownloadMediaKit: () => void;
}

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

export const HeroSection: React.FC<HeroSectionProps> = ({ lang, onDownloadMediaKit }) => {
  const isRtl = lang === 'ar';
  const prefersReducedMotion = useReducedMotion();

  const glowRawX = useMotionValue(0);
  const glowRawY = useMotionValue(0);
  const glowX = useSpring(glowRawX, { stiffness: 120, damping: 24 });
  const glowY = useSpring(glowRawY, { stiffness: 120, damping: 24 });

  const availabilityLabel = getAvailabilityText(lang);
  const heroWhatsAppUrl = buildWhatsAppUrl(
    getContextualWhatsAppMessage(lang, { source: 'hero' })
  );

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    glowRawX.set(nx * 28);
    glowRawY.set(ny * 22);
  };

  const handleHeroMouseLeave = () => {
    glowRawX.set(0);
    glowRawY.set(0);
  };

  return (
    <section
      id="top"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="relative pt-7 pb-12 lg:pt-14 lg:pb-20 overflow-x-clip border-b border-white/[0.06]"
    >
      {/* Subtle brand Violet -> Magenta wash behind the portrait zone only */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isRtl
            ? 'radial-gradient(560px 440px at 22% 45%, rgba(242, 0, 137, 0.12), rgba(124, 0, 255, 0.06) 45%, transparent 72%)'
            : 'radial-gradient(560px 440px at 78% 45%, rgba(242, 0, 137, 0.12), rgba(124, 0, 255, 0.06) 45%, transparent 72%)',
        }}
      />

      <div className="relative max-w-[1220px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Editorial Column — Immediate masked staggered text reveal */}
        <div className="lg:col-span-7 flex flex-col items-start">
          {/* Dynamic Current-Month Availability Strip (Clean editorial border, no pulsing dot) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0, ease: EXPO_OUT }}
            data-testid="live-availability-status"
            className="mb-4 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#F5F5F7] border-s-2 border-[#FF3B9A] ps-3 py-0.5"
          >
            <span>{availabilityLabel}</span>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05, ease: EXPO_OUT }}
            className="flex flex-wrap items-center gap-3 text-sm font-semibold text-[#9CA3AF] tracking-wide mb-3"
          >
            <span dir="ltr" className="font-mono font-bold text-[#FF3B9A] tabular-nums">
              {UI_COPY.sections.hero}
            </span>
            <span aria-hidden="true" className="text-[#343944]">
              /
            </span>
            <span>{UI_COPY.hero.locationLine[lang]}</span>
          </motion.div>

          <div className="overflow-hidden">
            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: EXPO_OUT }}
              className="font-black text-[#F5F5F7] leading-[1.06] tracking-tight text-balance"
              style={{ fontSize: 'clamp(2.65rem, 6.2vw, 4.75rem)' }}
            >
              {UI_COPY.hero.firstName[lang]}{' '}
              <span className="text-brand-gradient">{UI_COPY.hero.lastName[lang]}</span>
            </motion.h1>
          </div>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18, ease: EXPO_OUT }}
            className="mt-3.5 text-sm sm:text-lg font-bold text-[#F5F5F7] tracking-tight font-mono"
          >
            <span dir="ltr" className="inline-block">
              {UI_COPY.hero.roleTitle[lang]}
            </span>
          </motion.p>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25, ease: EXPO_OUT }}
            className="mt-5 text-base sm:text-lg text-[#9CA3AF] leading-relaxed max-w-[56ch]"
          >
            {UI_COPY.hero.positioning[lang]}
          </motion.p>

          {/* Unified Primary Magnetic WhatsApp CTA + Secondary Transparent CTA */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32, ease: EXPO_OUT }}
            className="mt-8 flex flex-wrap items-center gap-3.5 w-full sm:w-auto"
          >
            <div
              data-cursor="magnetic"
              className="flex-1 sm:flex-initial flex"
              onClick={() => playMicroSound('open')}
            >
              <MagneticButton
                href={heroWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-13 px-7 rounded-xl bg-brand-gradient hover:brightness-110 text-white font-extrabold text-base inline-flex items-center justify-center gap-2.5 transition-all duration-200 whitespace-nowrap shrink-0 shadow-lg shadow-[#F20089]/25"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span>{UI_COPY.hero.primaryCta[lang]}</span>
              </MagneticButton>
            </div>

            <a
              href="#diploma"
              data-testid="hero-diploma-cta"
              onClick={(e) => {
                const target = document.getElementById('diploma');
                if (target) {
                  e.preventDefault();
                  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 72);
                  window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
                }
                playMicroSound('open');
              }}
              className="h-13 px-6 rounded-xl bg-[#18191C] border border-[#FF3B9A]/70 hover:border-[#FF3B9A] hover:bg-[#FF3B9A]/10 text-[#F5F5F7] font-extrabold text-base inline-flex items-center justify-center gap-2 transition-colors duration-200 whitespace-nowrap shrink-0 flex-1 sm:flex-initial"
            >
              <GraduationCap className="w-5 h-5 text-[#FF3B9A] shrink-0" aria-hidden="true" />
              <span>{UI_COPY.hero.diplomaCta[lang]}</span>
            </a>

            <a
              href="#work"
              onClick={() => playMicroSound('tap')}
              className="h-13 px-6 rounded-xl border border-white/[0.12] hover:border-[#FF3B9A] text-[#F5F5F7] hover:text-[#FF3B9A] font-bold text-base inline-flex items-center justify-center gap-2 transition-colors duration-200 whitespace-nowrap shrink-0 flex-1 sm:flex-initial"
            >
              <span>{UI_COPY.hero.secondaryCta[lang]}</span>
              {isRtl ? (
                <ArrowDownLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
            </a>
          </motion.div>

          {/* Direct Social Links (Instagram, Facebook, LinkedIn) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4, ease: EXPO_OUT }}
            className="mt-8 pt-6 border-t border-white/[0.06] w-full flex flex-wrap items-center gap-3"
          >
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={lang === 'ar' ? 'إنستجرام إسلام سعيد' : 'Islam Saeid on Instagram'}
              className="h-11 px-4 rounded-lg bg-[#18191C] border border-white/[0.06] hover:border-[#FF3B9A] text-[#9CA3AF] hover:text-[#F5F5F7] inline-flex items-center gap-2 text-sm font-semibold transition-colors duration-200"
            >
              <InstagramIcon className="w-4 h-4 text-[#FF3B9A]" />
              <span>{lang === 'ar' ? 'إنستجرام' : 'Instagram'}</span>
            </a>

            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={lang === 'ar' ? 'فيسبوك إسلام سعيد' : 'Islam Saeid on Facebook'}
              className="h-11 px-4 rounded-lg bg-[#18191C] border border-white/[0.06] hover:border-[#FF3B9A] text-[#9CA3AF] hover:text-[#F5F5F7] inline-flex items-center gap-2 text-sm font-semibold transition-colors duration-200"
            >
              <FacebookIcon className="w-4 h-4 text-[#FF3B9A]" />
              <span>{lang === 'ar' ? 'فيسبوك' : 'Facebook'}</span>
            </a>

            <a
              href={SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={lang === 'ar' ? 'لينكدإن إسلام سعيد' : 'Islam Saeid on LinkedIn'}
              className="h-11 px-4 rounded-lg bg-[#18191C] border border-white/[0.06] hover:border-[#FF3B9A] text-[#9CA3AF] hover:text-[#F5F5F7] inline-flex items-center gap-2 text-sm font-semibold transition-colors duration-200"
            >
              <LinkedInIcon className="w-4 h-4 text-[#FF3B9A]" />
              <span>LinkedIn</span>
            </a>

            <button
              type="button"
              data-testid="hero-mediakit-btn"
              onClick={() => {
                playMicroSound('tap');
                onDownloadMediaKit();
              }}
              className="h-11 px-4 rounded-lg bg-[#18191C] border border-white/[0.1] hover:border-[#FF9E1B] text-[#F5F5F7] hover:text-[#FF9E1B] inline-flex items-center gap-2 text-sm font-bold transition-colors duration-200 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#FF9E1B]" aria-hidden="true" />
              <span>{lang === 'ar' ? 'ملف Media Kit PDF' : 'Media Kit PDF'}</span>
            </button>
          </motion.div>
        </div>

        {/* Studio Cutout Portrait Column — Subtle 1.04 -> 1.0 scale-in + mouse-tracking brand glow */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-[430px] rounded-2xl overflow-hidden bg-[#111214] border border-white/[0.08]">
            {/* Lightweight mouse-tracking backlit Violet -> Magenta -> Amber halo behind portrait */}
            <motion.div
              aria-hidden="true"
              style={prefersReducedMotion ? undefined : { x: glowX, y: glowY }}
              className="pointer-events-none absolute -inset-8 opacity-90"
            >
              <div
                className="w-full h-full"
                style={{
                  background:
                    'radial-gradient(circle at 46% 38%, rgba(242, 0, 137, 0.24), rgba(124, 0, 255, 0.16) 38%, rgba(255, 158, 27, 0.12) 60%, transparent 74%)',
                }}
              />
            </motion.div>

            <motion.img
              src="/assets/webp/hero-portrait.webp"
              alt={UI_COPY.hero.portraitAlt[lang]}
              width={960}
              height={1280}
              fetchPriority="high"
              decoding="sync"
              referrerPolicy="no-referrer"
              initial={prefersReducedMotion ? false : { scale: 1.04, opacity: 0.9 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: EXPO_OUT }}
              className="relative z-10 w-full aspect-[4/4.6] object-cover object-top"
            />

            {/* Measured bottom editorial caption strip */}
            <div className="relative z-20 bg-[#18191C] border-t border-white/[0.06] px-5 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#9CA3AF]">
                  {UI_COPY.hero.featuredMetricLabel[lang]}
                </p>
                <p className="text-sm font-bold text-[#F5F5F7] mt-0.5">
                  {UI_COPY.hero.featuredMetricSub[lang]}
                </p>
              </div>
              <div
                dir="ltr"
                className="text-2xl sm:text-3xl font-black text-brand-gradient font-mono tabular-nums whitespace-nowrap shrink-0"
              >
                30x ROAS
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
