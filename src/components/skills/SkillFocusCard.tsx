import React, { memo, useContext, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { SKILLS_DATA, SKILL_CATEGORIES, SkillItem } from '../../data/skills';
import { getRelatedSkillIds } from '../../features/skills/livingOrbitEngine';
import { AtlasReader, PathBookmark } from './AtlasReader';
import { TechLogo } from './TechLogo';

interface SkillFocusCardProps {
  backToProject?: React.ReactNode;
  skill: SkillItem;
  onSelectSkill: (skillId: string) => void;
  onClose: () => void;
  widthPx?: number;
  anchorSide?: 'left' | 'right' | 'center';
  isMobileLayout?: boolean;
}

const TIER_EDITORIAL_META: Record<
  SkillItem['tier'],
  { label: string; toneClass: string }
> = {
  core: {
    label: 'Core Architecture',
    toneClass: 'text-amber-200/85',
  },
  professional: {
    label: 'Production Stack',
    toneClass: 'text-purple-200/85',
  },
  ecosystem: {
    label: 'Ecosystem Tooling',
    toneClass: 'text-sky-200/80',
  },
};

export interface DossierStageRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface DossierPlacementInput {
  stageWidth: number;
  stageHeight: number;
  selectedPos: { x: number; y: number };
  relatedPositions: readonly { x: number; y: number }[];
  panelWidth?: number;
  panelHeight?: number;
}

export interface DossierPlacementResult {
  left: number;
  top: number;
  width: number;
  height: number;
  anchorSide: 'left' | 'right' | 'center';
  planetOverlap: number;
  selectedOverlap: number;
  relatedOverlap: number;
}

export const DOSSIER_DESKTOP_WIDTH = 440;
export const DOSSIER_ESTIMATED_HEIGHT = 276;

function rectOverlapArea(a: DossierStageRect, b: DossierStageRect): number {
  const ox = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const oy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return ox * oy;
}

function rectToPointDistance(rect: DossierStageRect, px: number, py: number): number {
  const cx = Math.max(rect.left, Math.min(px, rect.right));
  const cy = Math.max(rect.top, Math.min(py, rect.bottom));
  return Math.hypot(px - cx, py - cy);
}

/**
 * Computes collision-aware negative-space placement for the Orbital Editorial 3.0
 * floating typographic composition across left/right upper, mid, and lower flanks,
 * strictly avoiding:
 * 1. The central planetary focal sphere & nebula core
 * 2. The focused hero technology mark
 * 3. Local spatial constellation satellites & their unboxed labels
 * 4. Stage boundaries
 */
export function computeOrbitalDossierPlacement({
  stageWidth,
  stageHeight,
  selectedPos,
  relatedPositions,
  panelWidth: customWidth,
  panelHeight: customHeight,
}: DossierPlacementInput): DossierPlacementResult {
  const safeW = Math.max(480, stageWidth);
  const safeH = Math.max(420, stageHeight);

  const edgeMarginX = safeW >= 1200 ? 32 : 20;
  const topMargin = 20;
  const bottomMargin = 20;

  const panelWidth =
    customWidth ??
    (safeW >= 1120
      ? DOSSIER_DESKTOP_WIDTH
      : Math.max(300, Math.min(410, Math.floor(safeW * .39), safeW - edgeMarginX * 2)));
  const panelHeight = Math.max(210, Math.min(safeH - topMargin - bottomMargin, customHeight ?? DOSSIER_ESTIMATED_HEIGHT));

  const minX = edgeMarginX;
  const maxX = Math.max(minX, Math.round(safeW - panelWidth - edgeMarginX));
  const minY = topMargin;
  const maxY = Math.max(minY, Math.round(safeH - panelHeight - bottomMargin));

  // Central planetary sphere + bright core halo
  const planetBox: DossierStageRect = {
    left: safeW * 0.365,
    top: safeH * 0.21,
    right: safeW * 0.635,
    bottom: safeH * 0.59,
  };

  const selPxX = (selectedPos.x / 100) * safeW;
  const selPxY = (selectedPos.y / 100) * safeH;
  const selectedBox: DossierStageRect = {
    left: selPxX - 84,
    top: selPxY - 72,
    right: selPxX + 84,
    bottom: selPxY + 74,
  };

  const relatedBoxes: DossierStageRect[] = relatedPositions.map((rp) => {
    const rx = (rp.x / 100) * safeW;
    const ry = (rp.y / 100) * safeH;
    return {
      left: rx - 62,
      top: ry - 50,
      right: rx + 62,
      bottom: ry + 62,
    };
  });

  const leftInset = Math.min(maxX, Math.round(minX + safeW * 0.03));
  const rightInset = Math.max(minX, Math.round(maxX - safeW * 0.03));

  const rawCandidates: { x: number; y: number; side: 'left' | 'right' | 'center' }[] = [
    // Asymmetric editorial mid & upper-mid opposite bands (first-class open-space zones)
    { x: leftInset, y: Math.round(safeH * 0.25), side: 'left' },
    { x: rightInset, y: Math.round(safeH * 0.25), side: 'right' },
    { x: leftInset, y: Math.round((safeH - panelHeight) * 0.46), side: 'left' },
    { x: rightInset, y: Math.round((safeH - panelHeight) * 0.46), side: 'right' },
    { x: leftInset, y: Math.round(safeH * 0.54), side: 'left' },
    { x: rightInset, y: Math.round(safeH * 0.54), side: 'right' },
    // Edge-aligned flank candidates when tight on clearance
    { x: minX, y: Math.round(safeH * 0.24), side: 'left' },
    { x: maxX, y: Math.round(safeH * 0.24), side: 'right' },
    { x: minX, y: Math.round((safeH - panelHeight) * 0.48), side: 'left' },
    { x: maxX, y: Math.round((safeH - panelHeight) * 0.48), side: 'right' },
    { x: minX, y: maxY - 8, side: 'left' },
    { x: maxX, y: maxY - 8, side: 'right' },
    // Upper flanks
    { x: minX, y: minY + 12, side: 'left' },
    { x: maxX, y: minY + 12, side: 'right' },
    // Lower-center fallback only when both flanks overlap
    { x: Math.round((safeW - panelWidth) * 0.5), y: maxY, side: 'center' },
  ];

  // Deduplicate clamped candidates
  const candidates: {
    left: number;
    top: number;
    side: 'left' | 'right' | 'center';
  }[] = [];
  for (const c of rawCandidates) {
    const clampedX = Math.max(minX, Math.min(maxX, Math.round(c.x)));
    const clampedY = Math.max(minY, Math.min(maxY, Math.round(c.y)));
    const isDuplicate = candidates.some(
      (existing) =>
        Math.abs(existing.left - clampedX) < 14 &&
        Math.abs(existing.top - clampedY) < 14
    );
    if (!isDuplicate) {
      candidates.push({ left: clampedX, top: clampedY, side: c.side });
    }
  }

  let bestResult: DossierPlacementResult = {
    left: maxX,
    top: Math.round((safeH - panelHeight) * 0.46),
    width: panelWidth,
    height: panelHeight,
    anchorSide: 'right',
    planetOverlap: 0,
    selectedOverlap: 0,
    relatedOverlap: 0,
  };
  let bestScore = Infinity;

  const isWideDesktop = safeW >= 1024;
  const preferredSide: 'left' | 'right' = selectedPos.x < 50 ? 'right' : 'left';

  // Target a graceful diagonal editorial counterbalance to the selected cluster's vertical position
  const idealTopY =
    selectedPos.y > 56
      ? safeH * 0.28
      : selectedPos.y < 38
      ? safeH * 0.48
      : (safeH - panelHeight) * 0.46;

  for (const cand of candidates) {
    const rect: DossierStageRect = {
      left: cand.left,
      top: cand.top,
      right: cand.left + panelWidth,
      bottom: cand.top + panelHeight,
    };

    const planetOverlap = rectOverlapArea(rect, planetBox);
    const selectedOverlap = rectOverlapArea(rect, selectedBox);
    let relatedOverlap = 0;
    for (const rb of relatedBoxes) {
      relatedOverlap += rectOverlapArea(rect, rb);
    }

    // Clearance envelope around hero and related satellites
    const selDist = rectToPointDistance(rect, selPxX, selPxY);
    const selClearancePenalty = selDist < 108 ? (108 - selDist) * 320 : 0;

    let relClearancePenalty = 0;
    for (const rp of relatedPositions) {
      const rx = (rp.x / 100) * safeW;
      const ry = (rp.y / 100) * safeH;
      const d = rectToPointDistance(rect, rx, ry);
      if (d < 78) relClearancePenalty += (78 - d) * 180;
    }

    // Asymmetric opposite-hemisphere composition bias
    let compositionBias = 0;
    if (isWideDesktop && cand.side !== 'center') {
      compositionBias -= 3200;
      if (cand.side === preferredSide) {
        compositionBias -= 2200;
      }
    }

    // Prefer balanced diagonal poise in negative space over sticking arbitrarily at floor/ceiling
    const verticalBalancePenalty = Math.abs(cand.top - idealTopY) * 2.2;

    const score =
      planetOverlap * 24 +
      selectedOverlap * 90 +
      relatedOverlap * 14 +
      selClearancePenalty +
      relClearancePenalty +
      compositionBias +
      verticalBalancePenalty;

    if (score < bestScore) {
      bestScore = score;
      bestResult = {
        left: cand.left,
        top: cand.top,
        width: panelWidth,
        height: panelHeight,
        anchorSide: cand.side,
        planetOverlap,
        selectedOverlap,
        relatedOverlap,
      };
    }
  }

  return bestResult;
}

/** Technology entry shared by the constellation and the phone layout. */
export const SkillFocusCard: React.FC<SkillFocusCardProps> = memo(
  ({ skill, backToProject, onSelectSkill, onClose, widthPx, anchorSide, isMobileLayout }) => {
    const prefersReducedMotion = useReducedMotion();
    const fromStudio = Boolean(backToProject);
    const close = useRef<HTMLButtonElement>(null);
    const category = SKILL_CATEGORIES.find(c => c.id === skill.categoryId);
    const reader = useContext(AtlasReader);
    const translated = skill.note && reader?.chinese;
    const tier = TIER_EDITORIAL_META[skill.tier];
    const related = getRelatedSkillIds(skill.id).slice(0, 5)
      .map(id => SKILLS_DATA.find(s => s.id === id))
      .filter((s): s is SkillItem => Boolean(s));

    useEffect(() => {
      const button = close.current;
      if (!button) return;
      button.focus({ preventScroll: true });
      // On short displays the orbital stage extends beyond the bottom edge.
      const frame = requestAnimationFrame(() => {
        const panel = button.closest<HTMLElement>('.orbit-insight');
        if (!panel) return;
        // A project link starts a scroll to the entire chapter. Keep the same
        // destination if everything fits, even while this panel changes sides.
        const section = panel.closest<HTMLElement>('#skills');
        const behavior = prefersReducedMotion ? 'instant' : 'smooth';
        const map = panel.closest<HTMLElement>('.orbit-desktop, .orbit-mobile');
        if (fromStudio && section && map) {
          const mapBottom = map.getBoundingClientRect().bottom - section.getBoundingClientRect().top;
          if (mapBottom <= window.innerHeight) {
            section.scrollIntoView({ block: 'start', behavior });
            return;
          }
        }
        const stage = panel.closest<HTMLElement>('.orbit-desktop');
        const area = stage && stage.clientHeight <= window.innerHeight - 96 ? stage : panel;
        const bounds = area.getBoundingClientRect();
        if (bounds.top < 80 || bounds.bottom > window.innerHeight) {
          const alignTop = fromStudio || bounds.top < 80 || bounds.height > window.innerHeight - 96;
          area.scrollIntoView({ block: alignTop ? 'start' : 'nearest', behavior });
        }
      });
      return () => cancelAnimationFrame(frame);
    }, [skill.id, prefersReducedMotion, fromStudio]);

    return (
      <motion.div key={skill.id} role="dialog" aria-modal="false"
        aria-labelledby="orbit-name" aria-describedby="orbit-description"
        className="orbit-insight" data-side={anchorSide} onClick={e => e.stopPropagation()}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: .35, ease: [0.16, 1, 0.3, 1] }}
        style={{ width: widthPx, '--brand': skill.brandColor } as React.CSSProperties}>
        <header>
          {backToProject ?? <span>{skill.categoryNumber} &nbsp;/&nbsp; {translated ? category?.zh : category?.title}</span>}
          <button ref={close} type="button" className="orbit-round" onClick={onClose}
            aria-label="Close technology insight" title="Close (Esc)">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M3 17 17 3" /></svg>
          </button>
        </header>
        <h3>
          {isMobileLayout && (
            <span aria-hidden="true" className="inline-flex shrink-0">
              <TechLogo id={skill.id} name={skill.name} size={38} />
            </span>
          )}
          <span id="orbit-name" data-long={skill.name.length > 15 || (isMobileLayout && /\S{13}/.test(skill.name))}>{skill.name}</span>
        </h3>
        {reader && skill.note ? (
          <div className="atlas-language">
            <span lang="zh-CN">{skill.note.label}</span>
            <button type="button" aria-pressed={!translated} onClick={() => reader.changeLanguage(false)}>EN</button>
            <button type="button" lang="zh-CN" aria-pressed={translated} onClick={() => reader.changeLanguage(true)}>中文</button>
          </div>
        ) : <div className={`orbit-tier ${tier.toneClass}`}>{tier.label}</div>}
        <p lang={translated ? 'zh-CN' : 'en'} id="orbit-description">{translated ? skill.note!.zh : skill.insight}</p>
        <PathBookmark id={skill.id} />
        {related.length > 0 && (
          <div className="orbit-links">
            <h4>{translated ? '关联词条' : 'Related topics'} &nbsp; / &nbsp; {String(related.length).padStart(2, '0')}</h4>
            <div>
              {related.map(rel => (
                <button key={rel.id} type="button" onClick={() => onSelectSkill(rel.id)}
                  aria-label={translated && rel.note ? `查看关联词条 ${rel.note.label}` : `Inspect related technology ${rel.name}`}>
                  {isMobileLayout && <TechLogo id={rel.id} name={rel.name} size={16} />}
                  {translated && rel.note ? rel.note.label : rel.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    );
  }
);

SkillFocusCard.displayName = 'SkillFocusCard';
export default SkillFocusCard;
