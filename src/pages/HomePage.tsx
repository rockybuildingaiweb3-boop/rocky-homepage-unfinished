import React, { useCallback, useRef, useState } from 'react';
import { Navbar, Footer } from '../components/layout';
import { HomeSection, StudioSection, SkillsSection, type StudioHandle } from '../components/sections';
import { useScrollSpy } from '../features/scroll';
import { getReducedMotionPreference } from '../hooks/useDeviceCapabilities';
import type { ProjectVisit } from '../features/skills/projectStack';
import type { SiteData } from '../types';

interface HomePageProps {
  siteData: SiteData | null;
  isHeroAwake?: boolean;
  onReplay?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ siteData, isHeroAwake = true, onReplay }) => {
  const [moonlit, setMoonlit] = useState(false);
  const toggleMoonlight = useCallback(() => setMoonlit(previous => !previous), []);
  const studio = useRef<StudioHandle>(null);
  const readJournal = useCallback((language: 'en' | 'zh-CN') => studio.current?.openJournal(language), []);
  const readWork = useCallback((id: string, chinese: boolean) =>
    studio.current?.openWork(id, chinese ? 'zh-CN' : 'en'), []);
  const [visit, setVisit] = useState<ProjectVisit | null>(null);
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

  const exploreProjectSkill = useCallback((entry: ProjectVisit) => {
    setVisit(entry);
    setSkillsRequested(true);
    // Wait for the native project dialog to release its scroll lock.
    requestAnimationFrame(() => handleNavigate('skills'));
  }, [handleNavigate]);
  const endVisit = useCallback(() => setVisit(null), []);

  return (
    // Clip stray horizontal art without creating a scroll container for the chapter timelines.
    <main className="relative z-10 w-full overflow-x-clip">
      <Navbar moonlit={moonlit} onNavigate={handleNavigate} activeSection={activeSection} visible={isHeroAwake} />
      <HomeSection moonlit={moonlit} onToggleMoonlight={toggleMoonlight}
        onReadJournal={readJournal} onNavigate={handleNavigate} isAwake={isHeroAwake} onReplay={onReplay} />
      <StudioSection ref={studio} onExplore={exploreProjectSkill} />
      <SkillsSection onReadWork={readWork} requested={skillsRequested} visit={visit} onEndVisit={endVisit} />
      <Footer siteData={siteData} />
    </main>
  );
};

export default HomePage;
