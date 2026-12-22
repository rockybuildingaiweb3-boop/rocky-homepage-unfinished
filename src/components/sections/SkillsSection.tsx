import React, { memo, useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { SKILLS_DATA, SKILL_CATEGORIES } from '../../data/skills';
import type { ProjectVisit } from '../../features/skills/projectStack';
import { ChapterArc } from '../ceremony/ChapterArc';
import { SkillsAtmosphere } from '../skills/SkillsAtmosphere';
import { OrbitNavigation } from '../skills/OrbitNavigation';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities';
import '../skills/observatory.css';

type OrbitStage = typeof import('../skills/LivingOrbitStage');

// Keep the section, its heading and the starfield mask mounted. The orbit's icon
// library is large, so only request the stage as the visitor approaches it.
function useOrbitStage(requested: boolean) {
  const sectionRef = useRef<HTMLElement>(null);
  const [stage, setStage] = useState<OrbitStage | null>(null);
  const [nearby, setNearby] = useState(false);
  const [failed, setFailed] = useState(false);
  const load = nearby || requested;

  useEffect(() => {
    if (load || !sectionRef.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNearby(true);
    }, { rootMargin: '480px 0px' });
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [load]);

  useEffect(() => {
    if (!load || failed || stage) return;
    let active = true;
    import('../skills/LivingOrbitStage').then(
      (module) => { if (active) setStage(module); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [load, failed, stage]);

  return { sectionRef, stage, failed };
}

interface SkillsProps {
  requested?: boolean;
  visit?: ProjectVisit | null;
  onEndVisit?: () => void;
}

export const SkillsSection: React.FC<SkillsProps> = memo(({ requested = false, visit, onEndVisit }) => {
  const { sectionRef, stage, failed } = useOrbitStage(requested);
  const { prefersReducedMotion } = useDeviceCapabilities();
  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const still = paused || prefersReducedMotion || indexOpen;
  const indexButton = useRef<HTMLButtonElement>(null);
  const returnTarget = useRef<HTMLElement | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [focusedSkillId, setFocusedSkillId] = useState<string | null>(null);
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);

  const category = SKILL_CATEGORIES.find(item => item.id === selectedCategoryId);

  useEffect(() => {
    if (!visit) return;
    const skill = SKILLS_DATA.find(item => item.id === visit.skillId);
    if (!skill) return;
    returnTarget.current = indexButton.current;
    setHoveredSkillId(null);
    setSelectedCategoryId(skill.categoryId);
    setFocusedSkillId(skill.id);
  }, [visit]);

  const backToProject = visit && (
    <button type="button" autoFocus={failed} className="orbit-return" onClick={() => {
      returnTarget.current = null;
      setSelectedCategoryId(null);
      setHoveredSkillId(null);
      setFocusedSkillId(null);
      onEndVisit?.();
      visit.reopen();
    }}>← Back to {visit.title}</button>
  );

  const handleClearSkillFocus = useCallback(() => {
    onEndVisit?.();
    setFocusedSkillId(null);
    setHoveredSkillId(null);
    const target = returnTarget.current;
    returnTarget.current = null;
    if (!target) return;
    requestAnimationFrame(() => {
      const fallback = sectionRef.current?.querySelector<HTMLButtonElement>('.orbit-rail [aria-pressed=true]');
      const valid = target.isConnected && target.tabIndex >= 0 && getComputedStyle(target).visibility === 'visible';
      const button = valid ? target : fallback;
      button?.focus({ preventScroll: true });
      if (button?.matches(':focus-visible')) button.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
  }, [sectionRef, onEndVisit]);

  useEffect(() => {
    if (!active || indexOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector(':modal')) return;
      if (focusedSkillId) handleClearSkillFocus();
      else if (selectedCategoryId) setSelectedCategoryId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active, indexOpen, focusedSkillId, selectedCategoryId, handleClearSkillFocus]);

  const handleSelectCategory = useCallback((categoryId: string | null) => {
    returnTarget.current = null;
    onEndVisit?.();
    setSelectedCategoryId(categoryId);
    setFocusedSkillId(null);
    setHoveredSkillId(null);
  }, [onEndVisit]);

  const handleSelectSkill = useCallback((skillId: string) => {
    const skill = SKILLS_DATA.find((s) => s.id === skillId);
    if (!skill) return;

    if (!returnTarget.current && document.activeElement instanceof HTMLButtonElement) {
      returnTarget.current = document.activeElement;
    }
    setHoveredSkillId(null);
    // If user is currently filtering by a specific category and clicks a cross-category
    // related technology, transition smoothly to that technology's category
    setSelectedCategoryId((prevCat) =>
      prevCat && prevCat !== skill.categoryId ? skill.categoryId : prevCat
    );
    setFocusedSkillId(skillId);
  }, []);

  const handleHoverSkill = useCallback((id: string) => {
    setHoveredSkillId(id);
  }, []);

  const handleLeaveSkill = useCallback(() => {
    setHoveredSkillId(null);
  }, []);

  const effectiveSkillId = focusedSkillId || hoveredSkillId;

  // Compute active brand color for subtle planetary atmosphere resonance
  const activeBrandColor = useMemo(() => {
    if (effectiveSkillId) {
      const activeSkill = SKILLS_DATA.find((s) => s.id === effectiveSkillId);
      if (activeSkill?.brandColor) return activeSkill.brandColor;
    }
    return '#7042F8';
  }, [effectiveSkillId]);

  const interactionLevel: 1 | 2 | 3 = focusedSkillId
    ? 3
    : selectedCategoryId
    ? 2
    : 1;

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="relative flex flex-col items-center justify-center w-full mt-6 sm:mt-10 z-10 overflow-clip"
      aria-label="Living Orbit of Technologies"
      data-paused={still || !active}
      data-focused={Boolean(focusedSkillId)}
    >
      {/* ─── 1. CELESTIAL PLANET ATMOSPHERE (PRESERVED VISUAL ANCHOR) ─── */}
      <SkillsAtmosphere
        onActive={setActive}
        paused={still}
        activeBrandColor={activeBrandColor}
        isHovered={Boolean(effectiveSkillId)}
        interactionLevel={interactionLevel}
      />

      <ChapterArc chapter="orbit" />
      <header className="orbit-heading">
        <div>
          <p>Skills <span aria-hidden="true" /> {SKILLS_DATA.length} technologies</p>
          <h2>living <em>orbit</em></h2>
        </div>
        <div className="orbit-actions">
          <button type="button" ref={indexButton} className="orbit-browse"
            aria-haspopup="dialog" aria-label="Search technology index"
            disabled={!stage} onClick={() => setIndexOpen(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
            </svg>
            <span>Index</span>
          </button>
          {!prefersReducedMotion && (
            <button type="button" className="orbit-round" onClick={() => setPaused(prev => !prev)}
              aria-label={paused ? 'Resume orbital motion' : 'Pause orbital motion'}
              title={paused ? 'Resume motion' : 'Pause motion'}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d={paused ? 'M6 3 16 10 6 17Z' : 'M7 4V16 M13 4V16'} />
              </svg>
            </button>
          )}
        </div>
      </header>

      {stage && indexOpen && (
        <stage.SkillIndex onClose={() => setIndexOpen(false)}
          onSelect={id => {
            const skill = SKILLS_DATA.find(s => s.id === id);
            if (!skill) return;
            returnTarget.current = indexButton.current;
            setIndexOpen(false);
            setSelectedCategoryId(skill.categoryId);
            handleSelectSkill(id);
          }} />
      )}
      <OrbitNavigation selected={selectedCategoryId} onSelect={handleSelectCategory} reduced={prefersReducedMotion} />

      <div className="orbit-exhibit">
        {stage ? (
          <stage.LivingOrbitStage
            backToProject={backToProject}
            isMotionPaused={still || !active}
            selectedCategoryId={selectedCategoryId}
            focusedSkillId={focusedSkillId}
            hoveredSkillId={hoveredSkillId}
            onSelectSkill={handleSelectSkill}
            onClearSkillFocus={handleClearSkillFocus}
            onHoverSkill={handleHoverSkill}
            onLeaveSkill={handleLeaveSkill}
          />
        ) : (
          <div className="orbit-placeholder flex flex-col items-center justify-center gap-4 px-5 text-center">
            {failed ? (
              <>
                {backToProject}
                <p role="status">The interactive orbit could not load.</p>
                {/* A failed dynamic import can stay cached until a full reload. */}
                <button type="button" className="cursor-pointer underline underline-offset-4" onClick={() => window.location.reload()}>
                  Reload page
                </button>
                <p className="max-w-4xl max-h-72 overflow-auto text-sm leading-relaxed text-white/80">
                  {SKILLS_DATA.filter(skill => !category || category.id === skill.categoryId)
                    .map(skill => skill.name).join(' · ')}
                </p>
              </>
            ) : (
              <span role="status" className="font-mono text-sm text-white/75">
                Loading the orbit…
              </span>
            )}
          </div>
        )}
        <div className="orbit-caption">
          {category ? (
            <>
              <span>{category.title}</span>
              <span>{category.subtitle}</span>
              <button type="button" onClick={() => handleSelectCategory(null)}>← Return to all</button>
            </>
          ) : (
            <span>
              {failed ? 'Browse by discipline' : focusedSkillId ? 'Connected technologies' : 'Select a technology to explore its connections'}
            </span>
          )}
        </div>
      </div>
    </section>
  );
});

SkillsSection.displayName = 'SkillsSection';

export default SkillsSection;
