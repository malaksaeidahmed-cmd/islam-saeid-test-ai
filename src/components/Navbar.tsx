import React, { useState } from 'react';
import { Globe, Menu, X } from 'lucide-react';
import { SOCIAL_LINKS, UI_COPY, type Lang } from '../data/content';
import { WhatsAppIcon } from './Icons';

interface NavbarProps {
  lang: Lang;
  onToggleLang: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ lang, onToggleLang }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '#results', label: UI_COPY.nav.results[lang] },
    { href: '#work', label: UI_COPY.nav.work[lang] },
    { href: '#services', label: UI_COPY.nav.services[lang] },
    { href: '#experience', label: UI_COPY.nav.experience[lang] },
    { href: '#contact', label: UI_COPY.nav.contact[lang] },
  ];

  return (
    <header className="sticky top-0 z-50 h-16 bg-[#111214]/90 backdrop-blur-md border-b border-white/[0.06]">
      <div className="max-w-[1220px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 text-[#F5F5F7] font-extrabold text-lg tracking-tight whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-lg bg-[#B8FF00] text-[#0A0A0A] grid place-items-center font-mono font-bold text-sm"
          >
            IS
          </span>
          <span>{UI_COPY.brandName[lang]}</span>
        </a>

        {/* Zone 2: Clean 5-link Navigation */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}
          className="hidden lg:flex items-center gap-7"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-[#9CA3AF] hover:text-[#F5F5F7] transition-colors duration-200 whitespace-nowrap shrink-0 py-2 relative after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#B8FF00] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Prominent AR / EN Toggle + Compact WhatsApp CTA + Mobile Burger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={UI_COPY.nav.switchLangAria[lang]}
            className="h-11 px-3.5 rounded-lg bg-[#18191C] border border-white/[0.1] text-[#F5F5F7] hover:border-[#B8FF00] hover:text-[#B8FF00] transition-colors duration-200 inline-flex items-center gap-1.5 text-sm font-bold font-mono whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-4 h-4 text-[#B8FF00]" aria-hidden="true" />
            <span>{UI_COPY.nav.switchLang[lang]}</span>
          </button>

          <a
            href={SOCIAL_LINKS.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#B8FF00] hover:bg-[#CCFF47] text-[#0A0A0A] font-extrabold text-sm transition-colors duration-200 whitespace-nowrap shrink-0"
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            <span>{UI_COPY.nav.whatsappCta[lang]}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={
              mobileOpen ? UI_COPY.nav.menuCloseAria[lang] : UI_COPY.nav.menuOpenAria[lang]
            }
            className="lg:hidden w-11 h-11 rounded-lg bg-[#18191C] border border-white/[0.1] text-[#F5F5F7] inline-flex items-center justify-center hover:border-[#B8FF00] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label={lang === 'ar' ? 'قائمة الجوال' : 'Mobile navigation'}
          className="lg:hidden bg-[#111214]/98 border-b border-white/[0.06] px-5 py-4"
        >
          <div className="flex flex-col divide-y divide-white/[0.06]">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="min-h-[48px] flex items-center text-base font-bold text-[#F5F5F7] hover:text-[#B8FF00] transition-colors"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-4">
              <a
                href={SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="w-full h-12 rounded-lg bg-[#B8FF00] text-[#0A0A0A] font-extrabold text-base inline-flex items-center justify-center gap-2"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>{UI_COPY.nav.whatsappCta[lang]}</span>
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};
