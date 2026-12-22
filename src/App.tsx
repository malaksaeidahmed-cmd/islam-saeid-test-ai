import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { UI_COPY, type Lang, type WorkCategory } from './data/content';
import { getDirectionForLang } from './utils/portfolio';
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
import { CredentialsAndFooter } from './components/CredentialsAndFooter';
import { PitchAssistant } from './components/PitchAssistant';
import { OfflineIndicator } from './components/PWAInstallButton';

export default function App() {
  const [lang, setLang] = useState<Lang>('ar');
  const [activeCategory, setActiveCategory] = useState<WorkCategory>('all');
  const [pastHero, setPastHero] = useState(false);
  const [langSwitching, setLangSwitching] = useState(false);
  const switchTimerRef = useRef<number | null>(null);
  const pastHeroRef = useRef(false);

  useEffect(() => {
    const dir = getDirectionForLang(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = UI_COPY.pageTitle[lang];
  }, [lang]);

  useEffect(() => {
    let rafId = 0;
    const syncScroll = () => {
      rafId = 0;
      const next = window.scrollY > 460;
      if (next !== pastHeroRef.current) {
        pastHeroRef.current = next;
        setPastHero(next);
      }
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(syncScroll);
    };
    syncScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) window.clearTimeout(switchTimerRef.current);
    };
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

  return (
    <MotionConfig reducedMotion="user">
      <div
        dir={getDirectionForLang(lang)}
        className="min-h-screen bg-[#111214] text-[#F5F5F7] relative"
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
          <HeroSection lang={lang} />
          <KineticDivider />
          <ProofBar lang={lang} />
          <PortfolioSection
            lang={lang}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
          />
          <ServicesSection lang={lang} onJumpToCategory={handleJumpToCategory} />
          <KineticDivider
            text="MEDIA BUYING  •  30X ROAS  •  EVENTOCITY  •  PERFORMANCE MARKETING"
            reverse
          />
          <JourneyEventsSection lang={lang} />
          <RoiEstimatorSection lang={lang} />
          <CredentialsAndFooter lang={lang} pastHero={pastHero} />
        </main>

        <PitchAssistant lang={lang} />
        <OfflineIndicator lang={lang} />
      </div>
    </MotionConfig>
  );
}
