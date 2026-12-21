import React, { useCallback, useState } from 'react';
import { Navbar, Footer } from '../components/layout';
import { HomeSection, StudioSection, SkillsSection } from '../components/sections';
import { useScrollSpy } from '../features/scroll';
import { getReducedMotionPreference } from '../hooks/useDeviceCapabilities';
import type { SiteData } from '../types';

interface HomePageProps {
  siteData: SiteData | null;
  isHeroAwake?: boolean;
  onReplay?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ siteData, isHeroAwake = true, onReplay }) => {
  const [skillsRequested, setSkillsRequested] = useState(false);
  const { activeSection } = useScrollSpy({
    sectionIds: ['home', 'studio', 'skills', 'contact'],
  });

  const handleNavigate = useCallback((target: string) => {
    const behavior: ScrollBehavior = getReducedMotionPreference() ? 'instant' : 'smooth';

    if (target === 'home') {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    if (target === 'skills') setSkillsRequested(true);
    const element = document.getElementById(target);
    if (!element) return;
    if (target === 'studio') {
      // Nested overflow containers can swallow scrollIntoView's scroll margin.
      const inset = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
      const top = window.scrollY + element.getBoundingClientRect().top - inset;
      window.scrollTo({ top, behavior });
      return;
    }
    element.scrollIntoView({ behavior });
  }, []);

  return (
    <main className="relative z-10 w-full overflow-x-hidden">
      <Navbar onNavigate={handleNavigate} activeSection={activeSection} visible={isHeroAwake} />
      <HomeSection onNavigate={handleNavigate} isAwake={isHeroAwake} onReplay={onReplay} />
      <StudioSection />
      <SkillsSection requested={skillsRequested} />
      <Footer siteData={siteData} />
    </main>
  );
};

export default HomePage;
