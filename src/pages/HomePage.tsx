import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { ChapterArc } from '../components/ceremony/ChapterArc';
import { chapters, chapterFromHash } from '../data/site/chapters';
import { Navbar, Footer } from '../components/layout';
import { HomeSection, StudioSection, SkillsSection, type StudioHandle } from '../components/sections';
import { useScrollSpy } from '../features/scroll';
import { travelTo } from '../features/scroll/chapterTravel';
import type { ProjectVisit } from '../features/skills/projectStack';
import type { SiteData } from '../types';

interface HomePageProps {
  siteData: SiteData | null;
  isHeroAwake?: boolean;
  onReplay?: () => void;
}

export const HomePage: React.FC<HomePageProps> = React.memo(({ siteData, isHeroAwake = true, onReplay }) => {
  const [moonlit, setMoonlit] = useState(false);
  const toggleMoonlight = useCallback(() => setMoonlit(previous => !previous), []);
  const studio = useRef<StudioHandle>(null);
  const primeStudio = useCallback(() => studio.current?.prime(), []);
  const prepareStudio = useCallback(() => studio.current?.prepare(), []);
  const readJournal = useCallback((language: 'en' | 'zh-CN') => studio.current?.openJournal(language), []);
  const readWork = useCallback((id: string, chinese: boolean) =>
    studio.current?.openWork(id, chinese ? 'zh-CN' : 'en'), []);
  const [lastWork, setLastWork] = useState<string>();
  const [visit, setVisit] = useState<ProjectVisit | null>(null);
  const [skillsRequested, setSkillsRequested] = useState(false);
  const { activeSection } = useScrollSpy({
    sectionIds: chapters.map(chapter => chapter.id),
  });

  const handleNavigate = useCallback((target: string, immediate = false) => {
    if (target === 'skills') setSkillsRequested(true);
    if (target === 'studio') prepareStudio();
    const element = document.getElementById(target);
    if (element) travelTo(element, immediate);
  }, [prepareStudio]);

  // A shared link can arrive before React has mounted the browser's fragment target.
  useLayoutEffect(() => {
    const target = chapterFromHash(window.location.hash);
    if (!target) return;
    handleNavigate(target, true);
    if (target !== 'elsewhere') return;

    // The invitation above the social links can lose a line when the face
    // loads on narrow screens. Correct only a clipped, untouched landing.
    const landing = window.scrollY;
    let mounted = true;
    void document.fonts.ready.then(() => {
      if (!mounted || window.location.hash !== '#elsewhere' || Math.abs(window.scrollY - landing) > 4) return;
      const footer = document.getElementById(target);
      if (footer && footer.getBoundingClientRect().top < parseFloat(getComputedStyle(footer).scrollMarginTop) - 1) {
        handleNavigate(target, true);
      }
    });
    return () => { mounted = false; };
  }, [handleNavigate]);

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
        onReadJournal={readJournal} onLakeReady={primeStudio} onPrepareStudio={prepareStudio} onNavigate={handleNavigate} isAwake={isHeroAwake} onReplay={onReplay} />
      <ChapterArc chapter="studio" navigate={handleNavigate} />
      <StudioSection ref={studio} onRead={setLastWork} onExplore={exploreProjectSkill} />
      <ChapterArc chapter="skills" navigate={handleNavigate} />
      <SkillsSection onReadWork={readWork} requested={skillsRequested} visit={visit} onEndVisit={endVisit} />
      <ChapterArc chapter="contact" navigate={handleNavigate} />
      <Footer lastWork={lastWork} siteData={siteData} onReplay={onReplay} />
    </main>
  );
});

export default HomePage;
