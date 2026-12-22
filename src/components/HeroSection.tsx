import React from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ArrowDownLeft, ArrowDownRight } from 'lucide-react';
import { SOCIAL_LINKS, UI_COPY, type Lang } from '../data/content';
import { FacebookIcon, InstagramIcon, LinkedInIcon, WhatsAppIcon } from './Icons';
import { MagneticButton } from './MagneticButton';

interface HeroSectionProps {
  lang: Lang;
}

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

export const HeroSection: React.FC<HeroSectionProps> = ({ lang }) => {
  const isRtl = lang === 'ar';
  const prefersReducedMotion = useReducedMotion();

  const glowRawX = useMotionValue(0);
  const glowRawY = useMotionValue(0);
  const glowX = useSpring(glowRawX, { stiffness: 120, damping: 24 });
  const glowY = useSpring(glowRawY, { stiffness: 120, damping: 24 });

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
      {/* Subtle architectural lime wash behind the portrait zone only */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isRtl
            ? 'radial-gradient(540px 440px at 22% 45%, rgba(184, 255, 0, 0.08), transparent 70%)'
            : 'radial-gradient(540px 440px at 78% 45%, rgba(184, 255, 0, 0.08), transparent 70%)',
        }}
      />

      <div className="relative max-w-[1220px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Editorial Column — Immediate masked staggered text reveal */}
        <div className="lg:col-span-7 flex flex-col items-start">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0, ease: EXPO_OUT }}
            className="flex flex-wrap items-center gap-3 text-sm font-semibold text-[#9CA3AF] tracking-wide mb-3"
          >
            <span dir="ltr" className="font-mono font-bold text-[#B8FF00] tabular-nums">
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
              transition={{ duration: 0.55, delay: 0.08, ease: EXPO_OUT }}
              className="font-black text-[#F5F5F7] leading-[1.06] tracking-tight text-balance"
              style={{ fontSize: 'clamp(2.65rem, 6.2vw, 4.75rem)' }}
            >
              {UI_COPY.hero.firstName[lang]}{' '}
              <span className="text-[#B8FF00]">{UI_COPY.hero.lastName[lang]}</span>
            </motion.h1>
          </div>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: EXPO_OUT }}
            className="mt-3.5 text-sm sm:text-lg font-bold text-[#F5F5F7] tracking-tight font-mono"
          >
            <span dir="ltr" className="inline-block">
              {UI_COPY.hero.roleTitle[lang]}
            </span>
          </motion.p>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24, ease: EXPO_OUT }}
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
            <MagneticButton
              href={SOCIAL_LINKS.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="h-13 px-7 rounded-xl bg-[#B8FF00] hover:bg-[#CCFF47] text-[#0A0A0A] font-extrabold text-base inline-flex items-center justify-center gap-2.5 transition-colors duration-200 whitespace-nowrap shrink-0 flex-1 sm:flex-initial shadow-lg shadow-[#B8FF00]/10"
            >
              <WhatsAppIcon className="w-5 h-5 shrink-0" />
              <span>{UI_COPY.hero.primaryCta[lang]}</span>
            </MagneticButton>

            <a
              href="#work"
              className="h-13 px-7 rounded-xl border border-white/[0.12] hover:border-[#B8FF00] text-[#F5F5F7] hover:text-[#B8FF00] font-bold text-base inline-flex items-center justify-center gap-2 transition-colors duration-200 whitespace-nowrap shrink-0 flex-1 sm:flex-initial"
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
              className="h-11 px-4 rounded-lg bg-[#18191C] border border-white/[0.06] hover:border-[#B8FF00] text-[#9CA3AF] hover:text-[#F5F5F7] inline-flex items-center gap-2 text-sm font-semibold transition-colors duration-200"
            >
              <InstagramIcon className="w-4 h-4 text-[#B8FF00]" />
              <span>{lang === 'ar' ? 'إنستجرام' : 'Instagram'}</span>
            </a>

            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={lang === 'ar' ? 'فيسبوك إسلام سعيد' : 'Islam Saeid on Facebook'}
              className="h-11 px-4 rounded-lg bg-[#18191C] border border-white/[0.06] hover:border-[#B8FF00] text-[#9CA3AF] hover:text-[#F5F5F7] inline-flex items-center gap-2 text-sm font-semibold transition-colors duration-200"
            >
              <FacebookIcon className="w-4 h-4 text-[#B8FF00]" />
              <span>{lang === 'ar' ? 'فيسبوك' : 'Facebook'}</span>
            </a>

            <a
              href={SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={lang === 'ar' ? 'لينكدإن إسلام سعيد' : 'Islam Saeid on LinkedIn'}
              className="h-11 px-4 rounded-lg bg-[#18191C] border border-white/[0.06] hover:border-[#B8FF00] text-[#9CA3AF] hover:text-[#F5F5F7] inline-flex items-center gap-2 text-sm font-semibold transition-colors duration-200"
            >
              <LinkedInIcon className="w-4 h-4 text-[#B8FF00]" />
              <span>LinkedIn</span>
            </a>
          </motion.div>
        </div>

        {/* Studio Cutout Portrait Column — Subtle 1.04 -> 1.0 scale-in + mouse-tracking parallax glow */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-[430px] rounded-2xl overflow-hidden bg-[#111214] border border-white/[0.08]">
            {/* Lightweight mouse-tracking backlit lime halo behind portrait */}
            <motion.div
              aria-hidden="true"
              style={prefersReducedMotion ? undefined : { x: glowX, y: glowY }}
              className="pointer-events-none absolute -inset-8 opacity-80"
            >
              <div
                className="w-full h-full"
                style={{
                  background:
                    'radial-gradient(circle at 50% 42%, rgba(184, 255, 0, 0.2), transparent 60%)',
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
                className="text-2xl sm:text-3xl font-black text-[#B8FF00] font-mono tabular-nums whitespace-nowrap shrink-0"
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
