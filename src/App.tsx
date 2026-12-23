import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { PORTFOLIO_WORKS, UI_COPY, type Lang, type WorkCategory } from './data/content';
import { getDirectionForLang } from './utils/portfolio';
import {
  buildWorkHash,
  LANG_STORAGE_KEY,
  parseInitialLang,
  parseSectionIdFromHash,
  parseWorkIdFromHash,
} from './utils/deepLink';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { CustomCursor } from './components/CustomCursor';
import { KineticDivider } from './components/KineticDivider';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProofBar } from './components/ProofBar';
import { PortfolioSection } from './components/PortfolioSection';
import { ServicesSection } from './components/ServicesSection';
import { JourneyEventsSection } from './components/JourneyEventsSection';
import { RoiEstimatorSection } from './components/RoiEstimatorSection';
import { DiplomaSection } from './components/DiplomaSection';
import { CredentialsAndFooter } from './components/CredentialsAndFooter';
import { UnifiedActionDock } from './components/UnifiedActionDock';
import { MediaKitPrintSheet } from './components/MediaKitPrintSheet';
import { MediaKitModal } from './components/MediaKitModal';
import { OfflineIndicator } from './components/PWAInstallButton';

export default function App() {
  const validWorkIds = useMemo(() => new Set(PORTFOLIO_WORKS.map((w) => w.id)), []);

  const [lang, setLang] = useState<Lang>(() => {
    if (typeof window === 'undefined') return 'ar';
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    } catch {
      stored = null;
    }
    return parseInitialLang(window.location.search, stored);
  });

  const [activeCategory, setActiveCategory] = useState<WorkCategory>('all');
  const [activeWorkId, setActiveWorkId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return parseWorkIdFromHash(window.location.hash, validWorkIds);
  });

  const [langSwitching, setLangSwitching] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mediaKitOpen, setMediaKitOpen] = useState(false);
  const [mediaKitLang, setMediaKitLang] = useState<Lang>(lang);
  const switchTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2600);
  }, []);

  // Sync document lang/dir/title, persisted preference, and ?lang= query param cleanly
  useEffect(() => {
    const dir = getDirectionForLang(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = UI_COPY.pageTitle[lang];

    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage restrictions
    }

    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('lang') !== lang) {
        url.searchParams.set('lang', lang);
        window.history.replaceState(null, '', url.toString());
      }
    } catch {
      // Ignore history API restrictions
    }
  }, [lang]);

  // Support direct deep-links to in-page sections (e.g., /?lang=ar#diploma) on initial load
  useEffect(() => {
    const sectionId = parseSectionIdFromHash(window.location.hash);
    if (!sectionId) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, []);

  // Listen to browser hashchange / back-forward navigation for #work/<id> & ?lang=
  useEffect(() => {
    const syncFromLocation = () => {
      const nextWork = parseWorkIdFromHash(window.location.hash, validWorkIds);
      setActiveWorkId(nextWork);
      const urlLang = parseInitialLang(window.location.search, null);
      const params = new URLSearchParams(window.location.search);
      if (params.has('lang')) {
        setLang(urlLang);
      }
    };

    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, [validWorkIds]);

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) window.clearTimeout(switchTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleSelectWorkId = useCallback((workId: string | null) => {
    setActiveWorkId(workId);
    try {
      const url = new URL(window.location.href);
      if (workId) {
        url.hash = buildWorkHash(workId);
      } else if (url.hash.startsWith('#work/')) {
        url.hash = '';
      }
      window.history.replaceState(null, '', url.toString());
    } catch {
      // Ignore history restrictions
    }
  }, []);

  const handleToggleLang = useCallback(() => {
    if (switchTimerRef.current) window.clearTimeout(switchTimerRef.current);
    setLangSwitching(true);
    switchTimerRef.current = window.setTimeout(() => {
      setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
      setLangSwitching(false);
    }, 120);
  }, []);

  const handleJumpToCategory = useCallback((category: Exclude<WorkCategory, 'all'>) => {
    setActiveCategory(category);
    const workSection = document.getElementById('work');
    if (workSection) {
      const top = workSection.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }, []);

  const handleOpenMediaKit = useCallback(() => {
    setMediaKitLang(lang);
    setMediaKitOpen(true);
  }, [lang]);

  const handlePrintMediaKit = useCallback(() => {
    window.setTimeout(() => {
      window.print();
    }, 80);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {/* Screen Interactive Experience (Hidden cleanly during PDF print) */}
      <div
        dir={getDirectionForLang(lang)}
        className="min-h-screen bg-[#111214] text-[#F5F5F7] relative print:hidden"
      >
        <ScrollProgressBar />
        <CustomCursor lang={lang} />
        <div aria-hidden="true" className="film-grain" />

        <Navbar lang={lang} onToggleLang={handleToggleLang} />

        <main
          className={`transition-[opacity,filter] duration-200 ease-out ${
            langSwitching ? 'opacity-65 blur-[3px]' : 'opacity-100'
          }`}
        >
          <HeroSection lang={lang} onDownloadMediaKit={handleOpenMediaKit} />
          <KineticDivider />
          <ProofBar lang={lang} />
          <PortfolioSection
            lang={lang}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            activeWorkId={activeWorkId}
            onSelectWorkId={handleSelectWorkId}
            onToast={showToast}
          />
          <ServicesSection lang={lang} onJumpToCategory={handleJumpToCategory} />
          <KineticDivider
            text="MEDIA BUYING  •  30X ROAS  •  EVENTOCITY  •  PERFORMANCE MARKETING"
            reverse
          />
          <JourneyEventsSection lang={lang} />
          <RoiEstimatorSection lang={lang} />
          <DiplomaSection lang={lang} onToast={showToast} />
          <CredentialsAndFooter lang={lang} onDownloadMediaKit={handleOpenMediaKit} />
        </main>

        <UnifiedActionDock lang={lang} onDownloadMediaKit={handleOpenMediaKit} />
        <OfflineIndicator lang={lang} />

        <MediaKitModal
          isOpen={mediaKitOpen}
          lang={lang}
          previewLang={mediaKitLang}
          onChangePreviewLang={setMediaKitLang}
          onClose={() => setMediaKitOpen(false)}
          onPrint={handlePrintMediaKit}
        />

        {/* Subtle Transient Toast Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              role="status"
              aria-live="polite"
              data-testid="app-toast"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className="fixed bottom-20 inset-x-0 z-[70] pointer-events-none flex justify-center px-4"
            >
              <div className="bg-[#18191C] border border-[#FF3B9A]/50 text-[#F5F5F7] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-2xl shadow-black/80 inline-flex items-center gap-2">
                <Check className="w-4 h-4 text-[#FF3B9A] shrink-0" aria-hidden="true" />
                <span>{toastMessage}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Dedicated Print-Native Bilingual Vector Media Kit Sheet */}
      <MediaKitPrintSheet lang={mediaKitOpen ? mediaKitLang : lang} />
    </MotionConfig>
  );
}
