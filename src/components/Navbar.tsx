import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Globe, Menu, Volume2, VolumeX, X } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/content';
import { buildWhatsAppUrl, getContextualWhatsAppMessage } from '../utils/conversion';
import { playMicroSound, setMicroSoundEnabled } from '../utils/sound';
import { WhatsAppIcon } from './Icons';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  lang: Lang;
  onToggleLang: () => void;
}

const SECTION_IDS = ['results', 'work', 'services', 'experience', 'roi-estimator', 'diploma', 'contact'];

export const Navbar: React.FC<NavbarProps> = ({ lang, onToggleLang }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const prefersReducedMotion = useReducedMotion();

  const navItems = useMemo(
    () => [
      { id: 'results', href: '#results', label: UI_COPY.nav.results[lang] },
      { id: 'work', href: '#work', label: UI_COPY.nav.work[lang] },
      { id: 'services', href: '#services', label: UI_COPY.nav.services[lang] },
      { id: 'experience', href: '#experience', label: UI_COPY.nav.experience[lang] },
      { id: 'roi-estimator', href: '#roi-estimator', label: lang === 'ar' ? 'حاسبة العائد' : 'ROI Calculator' },
      { id: 'diploma', href: '#diploma', label: UI_COPY.nav.diploma[lang] },
      { id: 'contact', href: '#contact', label: UI_COPY.nav.contact[lang] },
    ],
    [lang]
  );

  // Track active section accurately for both short and tall sections (e.g. #work, #diploma)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId: number | null = null;

    const updateActiveSection = () => {
      rafId = null;
      if (window.scrollY < 160) {
        setActiveSection('');
        return;
      }

      const anchorY = Math.min(220, window.innerHeight * 0.3);
      let current = '';

      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY && rect.bottom > 90) {
          current = id;
          break;
        }
        if (rect.top <= anchorY) {
          current = id;
        }
      }

      // If scrolled near the very bottom of the page, activate the last section (#contact)
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        current = SECTION_IDS[SECTION_IDS.length - 1];
      }

      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('hashchange', scheduleUpdate);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('hashchange', scheduleUpdate);
    };
  }, []);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const whatsappUrl = buildWhatsAppUrl(
    getContextualWhatsAppMessage(lang, { source: 'navbar' })
  );

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setMicroSoundEnabled(next);
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    e.preventDefault();
    playMicroSound('tap');
    setMobileOpen(false);
    setActiveSection(targetId === 'top' ? '' : targetId);
    const offsetTop = targetId === 'top' ? 0 : Math.max(0, el.getBoundingClientRect().top + window.scrollY - 72);
    window.scrollTo({
      top: offsetTop,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <header className="sticky top-0 z-50 h-16 bg-[#111214]/92 backdrop-blur-md border-b border-white/[0.06]">
      <div className="max-w-[1220px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => handleNavClick(e, 'top')}
          className="inline-flex items-center gap-2.5 text-[#F5F5F7] font-extrabold text-lg tracking-tight whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <img
            src="/assets/webp/brand-logo-mark.webp"
            alt=""
            width={38}
            height={32}
            decoding="async"
            className="h-8 w-auto object-contain shrink-0"
          />
          <span>{UI_COPY.brandName[lang]}</span>
        </a>

        {/* Zone 2: Clean Navigation with Active Section Indicator */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}
          className="hidden lg:flex items-center gap-4 xl:gap-5"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.id)}
                className={`text-sm font-semibold transition-colors duration-200 whitespace-nowrap shrink-0 py-2 relative after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-gradient-to-r after:from-[#7C00FF] after:via-[#F20089] after:to-[#FF9E1B] after:transition-transform after:duration-200 ${
                  isActive
                    ? 'text-[#F5F5F7] after:scale-x-100'
                    : 'text-[#9CA3AF] hover:text-[#F5F5F7] after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Optional Sound FX + PWA Install + AR/EN Toggle + WhatsApp CTA + Mobile Burger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="sound-toggle"
            onClick={handleToggleSound}
            aria-pressed={soundOn}
            aria-label={
              soundOn
                ? lang === 'ar'
                  ? 'كتم الأصوات التفاعلية'
                  : 'Mute UI Sound FX'
                : lang === 'ar'
                  ? 'تفعيل الأصوات التفاعلية'
                  : 'Enable UI Sound FX'
            }
            title={
              soundOn
                ? lang === 'ar'
                  ? 'الأصوات التفاعلية مفعّلة'
                  : 'Micro UI Sounds: ON'
                : lang === 'ar'
                  ? 'الأصوات التفاعلية مكتومة'
                  : 'Micro UI Sounds: Muted'
            }
            className={`w-10 h-11 rounded-lg border inline-flex items-center justify-center transition-colors duration-200 shrink-0 cursor-pointer ${
              soundOn
                ? 'bg-[#F20089]/15 border-[#FF3B9A] text-[#FF3B9A]'
                : 'bg-[#18191C] border-white/[0.1] text-[#9CA3AF] hover:border-[#FF3B9A] hover:text-[#F5F5F7]'
            }`}
          >
            {soundOn ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <PWAInstallButton lang={lang} variant="navbar" />

          <button
            type="button"
            onClick={() => {
              playMicroSound('filter');
              onToggleLang();
            }}
            aria-label={UI_COPY.nav.switchLangAria[lang]}
            className="h-11 px-3.5 rounded-lg bg-[#18191C] border border-white/[0.1] text-[#F5F5F7] hover:border-[#FF3B9A] hover:text-[#FF3B9A] transition-colors duration-200 inline-flex items-center gap-1.5 text-sm font-bold font-mono whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-4 h-4 text-[#FF3B9A]" aria-hidden="true" />
            <span>{UI_COPY.nav.switchLang[lang]}</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="magnetic"
            onClick={() => playMicroSound('open')}
            className="hidden sm:inline-flex items-center gap-2 h-11 px-4 rounded-lg bg-brand-gradient hover:brightness-110 text-white font-extrabold text-sm transition-all duration-200 whitespace-nowrap shrink-0 shadow-lg shadow-[#F20089]/20"
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            <span>{UI_COPY.nav.whatsappCta[lang]}</span>
          </a>

          <button
            type="button"
            onClick={() => {
              playMicroSound('tap');
              setMobileOpen((prev) => !prev);
            }}
            aria-expanded={mobileOpen}
            aria-label={
              mobileOpen ? UI_COPY.nav.menuCloseAria[lang] : UI_COPY.nav.menuOpenAria[lang]
            }
            className="lg:hidden w-11 h-11 rounded-lg bg-[#18191C] border border-white/[0.1] text-[#F5F5F7] inline-flex items-center justify-center hover:border-[#FF3B9A] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Smooth Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label={lang === 'ar' ? 'قائمة الجوال' : 'Mobile navigation'}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden bg-[#111214]/98 backdrop-blur-md border-b border-white/[0.06] px-5 py-4 shadow-2xl shadow-black/70"
          >
            <div className="flex flex-col divide-y divide-white/[0.06]">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.id)}
                    className={`min-h-[48px] flex items-center justify-between text-base font-bold transition-colors ${
                      isActive ? 'text-[#FF3B9A]' : 'text-[#F5F5F7] hover:text-[#FF3B9A]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="w-2 h-2 rounded-full bg-brand-gradient" aria-hidden="true" />
                    )}
                  </a>
                );
              })}
              <div className="pt-4">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    playMicroSound('open');
                    setMobileOpen(false);
                  }}
                  className="w-full h-12 rounded-lg bg-brand-gradient hover:brightness-110 text-white font-extrabold text-base inline-flex items-center justify-center gap-2 shadow-lg shadow-[#F20089]/25"
                >
                  <WhatsAppIcon className="w-5 h-5" />
                  <span>{UI_COPY.nav.whatsappCta[lang]}</span>
                </a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
