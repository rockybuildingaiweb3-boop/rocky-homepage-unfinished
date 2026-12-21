import React, { memo, useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { SKILLS_DATA } from '../../data/skills';
import { SkillsAtmosphere } from '../skills/SkillsAtmosphere';

type OrbitStage = typeof import('../skills/LivingOrbitStage').LivingOrbitStage;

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
      (module) => { if (active) setStage(() => module.LivingOrbitStage); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [load, failed, stage]);

  return { sectionRef, stage, failed };
}

/**
 * SkillsSection — LIVING ORBIT / A LIVING FIELD OF TECHNOLOGIES
 *
 * Authentic technology brand marks float and flow along 4 counter-rotating curved
 * orbital streams in front of the cosmic purple planet (/videos/skills-bg.webm).
 * Preserves all 88 validated technologies and 8 canonical categories without
 * visual clutter, category spheres, or bottom dashboard panels.
 */
export const SkillsSection: React.FC<{ requested?: boolean }> = memo(({ requested = false }) => {
  const { sectionRef, stage: LivingOrbitStage, failed } = useOrbitStage(requested);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [focusedSkillId, setFocusedSkillId] = useState<string | null>(null);
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);

  // Keyboard Escape handler: clears focused skill first, then resets category filter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (focusedSkillId) {
          setFocusedSkillId(null);
        } else if (selectedCategoryId) {
          setSelectedCategoryId(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedSkillId, selectedCategoryId]);

  const handleSelectCategory = useCallback((categoryId: string | null) => {
    setSelectedCategoryId(categoryId);
    setFocusedSkillId(null);
    setHoveredSkillId(null);
  }, []);

  const handleSelectSkill = useCallback((skillId: string) => {
    const skill = SKILLS_DATA.find((s) => s.id === skillId);
    if (!skill) return;

    // If user is currently filtering by a specific category and clicks a cross-category
    // related technology, transition smoothly to that technology's category
    setSelectedCategoryId((prevCat) =>
      prevCat && prevCat !== skill.categoryId ? skill.categoryId : prevCat
    );
    setFocusedSkillId(skillId);
  }, []);

  const handleClearSkillFocus = useCallback(() => {
    setFocusedSkillId(null);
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
      className="relative flex flex-col items-center justify-center w-full mt-6 sm:mt-10 pt-20 sm:pt-24 pb-14 sm:pb-20 text-white z-10 bg-transparent overflow-hidden"
      aria-label="Living Orbit of Technologies"
    >
      {/* ─── 1. CELESTIAL PLANET ATMOSPHERE (PRESERVED VISUAL ANCHOR) ─── */}
      <SkillsAtmosphere
        activeBrandColor={activeBrandColor}
        isHovered={Boolean(effectiveSkillId)}
        interactionLevel={interactionLevel}
      />

      {/* ─── 2. MINIMAL EDITORIAL HEADER ─── */}
      <div className="w-[min(94vw,1800px)] max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col items-center text-center relative z-10 mb-2">
        <span className="font-mono text-[10px] tracking-[0.32em] uppercase text-white/40 mb-1 select-none">
          02 · Technical Architecture
        </span>
        <h2
          className="text-3xl sm:text-4xl md:text-5xl font-normal lowercase tracking-wide text-white/95 select-none"
          style={{ fontFamily: 'var(--title-font)' }}
        >
          instruments
        </h2>
      </div>

      {/* ─── 3. LIVING ORBIT FIELD OF TECHNOLOGIES ─── */}
      <div className="w-full relative z-10">
        {LivingOrbitStage ? (
          <LivingOrbitStage
            selectedCategoryId={selectedCategoryId}
            focusedSkillId={focusedSkillId}
            hoveredSkillId={hoveredSkillId}
            onSelectCategory={handleSelectCategory}
            onSelectSkill={handleSelectSkill}
            onClearSkillFocus={handleClearSkillFocus}
            onHoverSkill={handleHoverSkill}
            onLeaveSkill={handleLeaveSkill}
          />
        ) : (
          // Reserve the stage plus the category bar, which wraps at narrower widths.
          <div className="flex flex-col items-center justify-center gap-4 px-5 text-center h-[492px]
            md:h-[calc(clamp(680px,72vh,780px)+91px)] min-[86.25rem]:h-[calc(clamp(680px,72vh,780px)+79px)]
            min-[89.375rem]:h-[calc(clamp(680px,72vh,780px)+53px)]">
            {failed ? (
              <>
                <p role="status">The interactive orbit could not load.</p>
                {/* A failed dynamic import can stay cached until a full reload. */}
                <button type="button" className="cursor-pointer underline underline-offset-4" onClick={() => window.location.reload()}>
                  Reload page
                </button>
                <p className="max-w-4xl max-h-72 overflow-auto text-sm leading-relaxed text-white/80">
                  {SKILLS_DATA.map(skill => skill.name).join(' · ')}
                </p>
              </>
            ) : (
              <span role="status" className="font-mono text-sm text-white/75">
                Loading the orbit…
              </span>
            )}
          </div>
        )}
      </div>
    </section>
  );
});

SkillsSection.displayName = 'SkillsSection';

export default SkillsSection;
