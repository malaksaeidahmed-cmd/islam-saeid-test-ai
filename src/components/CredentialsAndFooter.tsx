import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, Check, Mail, MapPin, Phone } from 'lucide-react';
import {
  CERTIFICATIONS,
  DAILY_TOOLS,
  SOCIAL_LINKS,
  UI_COPY,
  type Lang,
} from '../data/content';
import { FacebookIcon, InstagramIcon, LinkedInIcon, WhatsAppIcon } from './Icons';
import { MagneticButton } from './MagneticButton';
import { PWAInstallButton } from './PWAInstallButton';
import { buildWhatsAppUrl, getContextualWhatsAppMessage } from '../utils/conversion';
import { playMicroSound } from '../utils/sound';

interface CredentialsAndFooterProps {
  lang: Lang;
  pastHero: boolean;
}

export const CredentialsAndFooter: React.FC<CredentialsAndFooterProps> = ({ lang, pastHero }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      {/* Certifications & Daily Tools Strip */}
      <section id="credentials" className="py-16 lg:py-20 border-b border-white/[0.06]">
        <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-bold text-[#FF3B9A] tracking-wide mb-2">
              {UI_COPY.credentials.eyebrow[lang]}
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-[#F5F5F7] leading-tight text-balance">
              {UI_COPY.credentials.heading[lang]}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Certifications List */}
            <div className="lg:col-span-6">
              <h3 className="text-base font-extrabold text-[#F5F5F7] mb-4">
                {UI_COPY.credentials.certsTitle[lang]}
              </h3>
              <ul className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
                {CERTIFICATIONS.map((cert, idx) => (
                  <li key={idx} className="py-3.5 flex items-center gap-3 text-sm sm:text-base">
                    <Check className="w-4 h-4 text-[#FF3B9A] shrink-0" aria-hidden="true" />
                    <span className="font-semibold text-[#F5F5F7]">{cert[lang]}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Everyday Performance Tools (Clean 12-Item Structured Grid, No Candy Pills) */}
            <div className="lg:col-span-6">
              <h3 className="text-base font-extrabold text-[#F5F5F7] mb-4">
                {UI_COPY.credentials.toolsTitle[lang]}
              </h3>
              <ul
                dir="ltr"
                className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-white/[0.06] border border-white/[0.06] rounded-xl overflow-hidden"
              >
                {DAILY_TOOLS.map((tool) => (
                  <li
                    key={tool}
                    className="bg-[#18191C] px-3.5 py-3.5 text-sm font-bold text-[#D4D8E0] text-center"
                  >
                    {tool}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Final Conversion Contact Block */}
      <section id="contact" className="py-16 lg:py-24">
        <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
          <div className="rounded-3xl bg-[#18191C] border border-white/[0.08] p-7 sm:p-10 lg:p-14">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 text-sm font-bold mb-2">
                <span dir="ltr" className="font-mono text-[#FF3B9A] tabular-nums">
                  {UI_COPY.sections.contact}
                </span>
                <span aria-hidden="true" className="text-[#343944]">
                  /
                </span>
                <span className="text-[#FF3B9A] tracking-wide">
                  {UI_COPY.contact.eyebrow[lang]}
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl lg:text-[2.75rem] font-black text-[#F5F5F7] leading-tight text-balance">
                {UI_COPY.contact.heading[lang]}
              </h2>
              <p className="mt-4 text-base sm:text-lg text-[#9CA3AF] leading-relaxed">
                {UI_COPY.contact.subtitle[lang]}
              </p>

              {/* Unified Direct CTAs (No complex forms or friction) */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <div
                  data-cursor="magnetic"
                  onClick={() => playMicroSound('open')}
                >
                  <MagneticButton
                    href={buildWhatsAppUrl(
                      getContextualWhatsAppMessage(lang, { source: 'contact' })
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-13 px-7 rounded-xl bg-brand-gradient hover:brightness-110 text-white font-extrabold text-base inline-flex items-center justify-center gap-2.5 transition-all duration-200 whitespace-nowrap shadow-lg shadow-[#F20089]/25"
                  >
                    <WhatsAppIcon className="w-5 h-5 shrink-0" />
                    <span>{UI_COPY.contact.primaryCta[lang]}</span>
                  </MagneticButton>
                </div>

                <a
                  href={`mailto:${SOCIAL_LINKS.email}`}
                  className="h-13 px-7 rounded-xl border border-white/[0.12] hover:border-[#FF3B9A] text-[#F5F5F7] hover:text-[#FF3B9A] font-bold text-base inline-flex items-center justify-center gap-2 transition-colors duration-200 whitespace-nowrap"
                >
                  <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{UI_COPY.contact.emailCta[lang]}</span>
                </a>
              </div>
            </div>

            {/* Contact Details Row */}
            <div className="mt-10 pt-8 border-t border-white/[0.06] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="text-xs font-bold text-[#737A87] mb-1">
                  {UI_COPY.contact.phonePrimaryLabel[lang]}
                </p>
                <a
                  href="tel:+201021252183"
                  dir="ltr"
                  className="inline-flex items-center gap-2 text-base font-extrabold font-mono text-[#F5F5F7] hover:text-[#FF3B9A] transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#FF3B9A]" aria-hidden="true" />
                  <span>{SOCIAL_LINKS.phonePrimary}</span>
                </a>
              </div>

              <div>
                <p className="text-xs font-bold text-[#737A87] mb-1">
                  {UI_COPY.contact.phoneSecondaryLabel[lang]}
                </p>
                <a
                  href="tel:+201008761913"
                  dir="ltr"
                  className="inline-flex items-center gap-2 text-base font-extrabold font-mono text-[#F5F5F7] hover:text-[#FF3B9A] transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#737A87]" aria-hidden="true" />
                  <span>{SOCIAL_LINKS.phoneSecondary}</span>
                </a>
              </div>

              <div>
                <p className="text-xs font-bold text-[#737A87] mb-1">
                  {UI_COPY.contact.emailLabel[lang]}
                </p>
                <a
                  href={`mailto:${SOCIAL_LINKS.email}`}
                  dir="ltr"
                  className="text-sm sm:text-base font-bold text-[#F5F5F7] hover:text-[#FF3B9A] transition-colors break-all"
                >
                  {SOCIAL_LINKS.email}
                </a>
              </div>

              <div>
                <p className="text-xs font-bold text-[#737A87] mb-1">
                  {UI_COPY.contact.locationLabel[lang]}
                </p>
                <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#D4D8E0]">
                  <MapPin className="w-4 h-4 text-[#FF3B9A] shrink-0" aria-hidden="true" />
                  <span>{UI_COPY.contact.locationValue[lang]}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer with Official Brand Logo */}
      <footer className="border-t border-white/[0.06] bg-[#0D0E10] pt-8 pb-24">
        <div className="max-w-[1220px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-3 text-sm text-[#9CA3AF]">
            <img
              src="/assets/webp/brand-logo-mark.webp"
              alt=""
              width={34}
              height={28}
              loading="lazy"
              decoding="async"
              className="h-7 w-auto object-contain shrink-0"
            />
            <p className="text-center sm:text-start">
              <strong className="text-[#F5F5F7] font-extrabold">{UI_COPY.brandName[lang]}</strong>{' '}
              <span aria-hidden="true">·</span>{' '}
              <span dir="ltr" className="font-mono text-xs text-[#737A87]">
                {SOCIAL_LINKS.domain}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-sm font-bold text-[#9CA3AF]">
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#FF3B9A] transition-colors min-h-[40px]"
            >
              <InstagramIcon className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إنستجرام' : 'Instagram'}</span>
            </a>
            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#FF3B9A] transition-colors min-h-[40px]"
            >
              <FacebookIcon className="w-4 h-4" />
              <span>{lang === 'ar' ? 'فيسبوك' : 'Facebook'}</span>
            </a>
            <a
              href={SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#FF3B9A] transition-colors min-h-[40px]"
            >
              <LinkedInIcon className="w-4 h-4" />
              <span>LinkedIn</span>
            </a>
            <PWAInstallButton lang={lang} variant="footer" />
            <a
              href="#top"
              className="inline-flex items-center gap-1 text-[#F5F5F7] hover:text-[#FF3B9A] transition-colors min-h-[40px]"
            >
              <span>{UI_COPY.contact.backToTop[lang]}</span>
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>

      {/* Floating Quick-Access WhatsApp Button — Appears ONLY after scrolling past Hero */}
      <AnimatePresence>
        {pastHero && (
          <motion.a
            data-testid="floating-whatsapp-btn"
            data-cursor="magnetic"
            href={buildWhatsAppUrl(
              getContextualWhatsAppMessage(lang, { source: 'floating' })
            )}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={UI_COPY.contact.primaryCta[lang]}
            onClick={() => playMicroSound('open')}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.9 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-5 end-5 z-40 h-12 px-4 rounded-full bg-brand-gradient hover:brightness-110 text-white shadow-xl shadow-[#F20089]/30 inline-flex items-center justify-center gap-2 font-extrabold text-sm transition-transform duration-150 hover:scale-105"
          >
            <WhatsAppIcon className="w-5 h-5 shrink-0" />
            <span className="hidden sm:inline">{UI_COPY.contact.primaryCta[lang]}</span>
          </motion.a>
        )}
      </AnimatePresence>
    </>
  );
};
