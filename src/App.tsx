import { useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { UI_COPY, type Lang, type WorkCategory } from './data/content';
import { getDirectionForLang } from './utils/portfolio';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProofBar } from './components/ProofBar';
import { PortfolioSection } from './components/PortfolioSection';
import { ServicesSection } from './components/ServicesSection';
import { JourneyEventsSection } from './components/JourneyEventsSection';
import { CredentialsAndFooter } from './components/CredentialsAndFooter';

export default function App() {
  const [lang, setLang] = useState<Lang>('ar');
  const [activeCategory, setActiveCategory] = useState<WorkCategory>('all');
  const [pastHero, setPastHero] = useState(false);
  const [langSwitching, setLangSwitching] = useState(false);
  const switchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const dir = getDirectionForLang(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = UI_COPY.pageTitle[lang];
  }, [lang]);

  useEffect(() => {
    const onScroll = () => {
      setPastHero(window.scrollY > 460);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) window.clearTimeout(switchTimerRef.current);
    };
  }, []);

  const handleToggleLang = () => {
    if (switchTimerRef.current) window.clearTimeout(switchTimerRef.current);
    setLangSwitching(true);
    switchTimerRef.current = window.setTimeout(() => {
      setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
      setLangSwitching(false);
    }, 130);
  };

  const handleJumpToCategory = (category: Exclude<WorkCategory, 'all'>) => {
    setActiveCategory(category);
    const workSection = document.getElementById('work');
    workSection?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        dir={getDirectionForLang(lang)}
        className="min-h-screen bg-[#111214] text-[#F5F5F7] relative"
      >
        <ScrollProgressBar />
        <div aria-hidden="true" className="film-grain" />

        <Navbar lang={lang} onToggleLang={handleToggleLang} />

        <main
          className={`transition-[opacity,filter] duration-250 ease-out ${
            langSwitching ? 'opacity-65 blur-[3px]' : 'opacity-100'
          }`}
        >
          <HeroSection lang={lang} />
          <ProofBar lang={lang} />
          <PortfolioSection
            lang={lang}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
          />
          <ServicesSection lang={lang} onJumpToCategory={handleJumpToCategory} />
          <JourneyEventsSection lang={lang} />
          <CredentialsAndFooter lang={lang} pastHero={pastHero} />
        </main>
      </div>
    </MotionConfig>
  );
}
