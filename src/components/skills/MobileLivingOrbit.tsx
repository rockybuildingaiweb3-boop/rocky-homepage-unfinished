import { AtlasReader } from './AtlasReader';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SKILLS_DATA } from '../../data/skills';
import {
  FEATURED_ANCHOR_SPECS,
  FeaturedAnchorTier,
  getRelatedSkillIds,
} from '../../features/skills/livingOrbitEngine';
import { TechLogo } from './TechLogo';
import { SkillFocusCard } from './SkillFocusCard';

interface MobileLivingOrbitProps {
  backToProject?: React.ReactNode;
  selectedCategoryId: string | null;
  focusedSkillId: string | null;
  isMotionPaused: boolean;
  onSelectSkill: (skillId: string) => void;
  onClearSkillFocus: () => void;
}

/**
 * Asymmetric 14-point mobile spatial coordinates in `All` mode (Living Orbit 2.2):
 * - First 4 slots: Level 1 Primary Featured Anchors (OpenAI, Python, React, TypeScript — 48–52px)
 * - Next 4 slots: Level 2 Secondary Featured Anchors (LangGraph, PostgreSQL, Node.js, Three.js — 38–40px)
 * - Next 6 slots: Supporting cycling ambient marks (26–28px)
 * Leaves the central planet core (50%, 48%) clear and luminous.
 */
const MOBILE_ALL_SLOTS: readonly {
  x: number;
  y: number;
  size: number;
  isFeatured: boolean;
  anchorTier: FeaturedAnchorTier | null;
}[] = [
  // 4 Primary Featured Anchors (Level 1 — Dominant Focal Anchors, 48–52px)
  { x: 80, y: 23, size: 52, isFeatured: true, anchorTier: 'primary' }, // OpenAI
  { x: 20, y: 24, size: 50, isFeatured: true, anchorTier: 'primary' }, // Python
  { x: 50, y: 11.5, size: 48, isFeatured: true, anchorTier: 'primary' }, // React
  { x: 16, y: 63, size: 48, isFeatured: true, anchorTier: 'primary' }, // TypeScript
  // 4 Secondary Featured Anchors (Level 2 — Supporting Focal Anchors, 38–40px)
  { x: 84, y: 55, size: 40, isFeatured: true, anchorTier: 'secondary' }, // LangGraph
  { x: 26, y: 81, size: 40, isFeatured: true, anchorTier: 'secondary' }, // PostgreSQL
  { x: 14, y: 43, size: 38, isFeatured: true, anchorTier: 'secondary' }, // Node.js
  { x: 74, y: 76, size: 38, isFeatured: true, anchorTier: 'secondary' }, // Three.js
  // 6 Supporting Ambient Slots (placed in open channels away from anchor icons & captions)
  { x: 24, y: 6.5, size: 26, isFeatured: false, anchorTier: null },
  { x: 76, y: 6.5, size: 26, isFeatured: false, anchorTier: null },
  { x: 86, y: 39, size: 27, isFeatured: false, anchorTier: null },
  { x: 51, y: 69, size: 28, isFeatured: false, anchorTier: null },
  { x: 52, y: 92, size: 26, isFeatured: false, anchorTier: null },
  { x: 86, y: 93, size: 26, isFeatured: false, anchorTier: null },
];

/**
 * Asymmetric 11-point mobile spatial coordinates when a Category is selected.
 */
const MOBILE_CATEGORY_SLOTS: readonly { x: number; y: number; size: number }[] = [
  // Core (1..3)
  { x: 18, y: 25, size: 48 },
  { x: 82, y: 23, size: 48 },
  { x: 50, y: 10, size: 46 },
  // Professional (4..8)
  { x: 17, y: 48, size: 38 },
  { x: 83, y: 46, size: 38 },
  { x: 18, y: 67, size: 38 },
  { x: 82, y: 66, size: 38 },
  { x: 50, y: 72, size: 38 },
  // Ecosystem (9..11)
  { x: 18, y: 88, size: 32 },
  { x: 50, y: 91, size: 32 },
  { x: 82, y: 88, size: 32 },
];

const anchors = FEATURED_ANCHOR_SPECS.map(a => SKILLS_DATA.find(s => s.id === a.id)!);
const pool = SKILLS_DATA.filter(skill => !anchors.includes(skill));
const step = MOBILE_ALL_SLOTS.length - anchors.length;
const pages = Math.ceil(pool.length / step);
const folio = (page: number) => String(page).padStart(2, '0');

/**
 * MobileLivingOrbit — Dedicated Mobile Orbital Sculpture (< 768px)
 */
export const MobileLivingOrbit: React.FC<MobileLivingOrbitProps> = ({
  backToProject,
  selectedCategoryId,
  focusedSkillId,
  isMotionPaused,
  onSelectSkill,
  onClearSkillFocus,
}) => {
  const chinese = React.useContext(AtlasReader)?.chinese;
  const [waveIndex, setWaveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const [keyboardActive, setKeyboardActive] = useState(false);
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const [manual, setManual] = useState(false);
  const turn = (direction: number) => {
    setManual(true);
    setWaveIndex(i => (i + direction + pages) % pages);
  };

  useEffect(() => {
    if (!manual || isMotionPaused || focusedSkillId || selectedCategoryId) return;
    const timer = window.setTimeout(() => setManual(false), 12000);
    return () => window.clearTimeout(timer);
  }, [manual, isMotionPaused, focusedSkillId, selectedCategoryId, waveIndex]);

  useEffect(() => {
    if (selectedCategoryId || focusedSkillId || isMotionPaused || keyboardActive || manual) return;
    const timer = window.setInterval(() => {
      if (!start.current) setWaveIndex(i => (i + 1) % pages);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [selectedCategoryId, focusedSkillId, isMotionPaused, keyboardActive, manual]);

  const focusedSkill = useMemo(
    () => (focusedSkillId ? SKILLS_DATA.find((s) => s.id === focusedSkillId) || null : null),
    [focusedSkillId]
  );

  const positionedMobileNodes = useMemo(() => {
    if (selectedCategoryId) {
      const catSkills = SKILLS_DATA.filter((s) => s.categoryId === selectedCategoryId);
      const ordered = [
        ...catSkills.filter((s) => s.tier === 'core'),
        ...catSkills.filter((s) => s.tier === 'professional'),
        ...catSkills.filter((s) => s.tier === 'ecosystem'),
      ];
      return ordered.map((skill, idx) => {
        const slot = MOBILE_CATEGORY_SLOTS[idx % MOBILE_CATEGORY_SLOTS.length];
        return {
          skill,
          x: slot.x,
          y: slot.y,
          size: slot.size,
          showLabel: true,
          anchorTier: null as FeaturedAnchorTier | null,
        };
      });
    }

    const combined = [...anchors, ...pool.slice(waveIndex * step, (waveIndex + 1) * step)];
    return combined.map((skill, idx) => {
      const slot = MOBILE_ALL_SLOTS[idx];
      return {
        skill,
        x: slot.x,
        y: slot.y,
        size: slot.size,
        showLabel: slot.isFeatured,
        anchorTier: slot.anchorTier,
      };
    });
  }, [selectedCategoryId, waveIndex]);

  return (
    <div className="orbit-mobile" onClick={() => { if (focusedSkillId) onClearSkillFocus(); }}>
      <div
        className="orbit-mobile-map"
        inert={Boolean(focusedSkill)}
        data-paging={!selectedCategoryId}
        onPointerDown={event => {
          if (!event.isPrimary) { start.current = null; return; }
          swiped.current = false;
          if (selectedCategoryId || event.button !== 0) return;
          start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          (event.target as Element).setPointerCapture(event.pointerId);
        }}
        onPointerCancel={() => { start.current = null; }}
        onPointerUp={event => {
          const origin = start.current;
          if (!origin || origin.id !== event.pointerId) return;
          start.current = null;
          const dx = event.clientX - origin.x;
          const dy = event.clientY - origin.y;
          swiped.current = Math.hypot(dx, dy) > 12;
          if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.4) turn(dx < 0 ? 1 : -1);
        }}
        onClickCapture={event => {
          if (swiped.current && event.detail) {
            event.stopPropagation();
            event.preventDefault();
          }
        }}
        onFocus={e => setKeyboardActive(e.target.matches(':focus-visible'))}
        onBlur={() => setKeyboardActive(false)}
      >
        {!selectedCategoryId && (
          <svg className="orbit-meridian" aria-hidden="true" viewBox="-180 -240 360 480" preserveAspectRatio="none" fill="none" stroke="currentColor">
            <g transform="rotate(-31)">
              <ellipse rx="115" ry="218" />
              <ellipse rx="120" ry="223" pathLength="180" strokeDasharray=".16 .84" strokeWidth="3" opacity=".65" />
              <ellipse rx="118" ry="221" pathLength="36" strokeDasharray=".05 .95" strokeWidth="9" />
            </g>
            <ellipse rx="169" ry="80" transform="rotate(-20)" />
            <ellipse rx="163" ry="76" transform="rotate(-20)" strokeDasharray="1 6" />
            <path d="M-151-150Q-116 3 161 136" strokeDasharray="4 5" />
          </svg>
        )}
        {positionedMobileNodes.map(({ skill, x, y, size, showLabel, anchorTier }, idx) => {
          const isPrimary = anchorTier === 'primary';
          return (
            <button key={skill.id} type="button" aria-label={chinese ? `查看 ${skill.note?.label ?? skill.name}` : `Inspect ${skill.name}`}
              onClick={e => { e.stopPropagation(); onSelectSkill(skill.id); }}
              data-orbit-skill={skill.id} data-featured={showLabel}
              data-bezel={Boolean(anchorTier)} data-anchor-tier={anchorTier ?? undefined}
              style={{
                left: `${x}%`, top: `${y}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: isPrimary ? 30 : showLabel ? 22 : 14,
              }}>
              <span className="orbit-floating orbit-symbol" style={{
                animationDelay: `${-idx * .55}s`,
                filter: `drop-shadow(0 5px 10px #030014) drop-shadow(0 0 12px ${skill.brandColor}44)`,
              }}>
                <TechLogo id={skill.id} name={skill.name} size={size} />
              </span>
              {showLabel && <span className="orbit-label">{chinese && skill.note ? skill.note.label : skill.name}</span>}
            </button>
          );
        })}
      </div>
      {!selectedCategoryId && !focusedSkill && (
        <nav className="orbit-pages" aria-label={chinese ? '浏览环绕星体' : 'Browse orbiting skills'}
          onKeyDown={e => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            e.preventDefault();
            turn(e.key === 'ArrowRight' ? 1 : -1);
          }}>
          <button type="button" aria-label={chinese ? '上一组技能' : 'Previous group'} onClick={() => turn(-1)}>←</button>
          <span>{chinese ? '环绕星体' : 'Orbit'}</span>
          <i aria-hidden="true"><b style={{ transform: `scaleX(${(waveIndex + 1) / pages})` }} /></i>
          <span aria-live={manual ? 'polite' : 'off'} aria-atomic="true">{folio(waveIndex + 1)} / {folio(pages)}</span>
          <button type="button" aria-label={chinese ? '下一组技能' : 'Next group'} onClick={() => turn(1)}>→</button>
        </nav>
      )}
      <AnimatePresence>
        {focusedSkill && (
          <motion.div
            key="mobile-orbital-dossier"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.28,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="orbit-mobile-sheet"
          >
            <SkillFocusCard
              backToProject={backToProject}
              skill={focusedSkill}
              isMobileLayout
              onSelectSkill={onSelectSkill}
              onClose={onClearSkillFocus}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MobileLivingOrbit;
