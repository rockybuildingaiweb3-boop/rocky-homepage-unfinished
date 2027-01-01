import React, { memo, useContext, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { SKILLS_DATA, SKILL_CATEGORIES, SkillItem } from '../../data/skills';
import { getRelatedSkillIds } from '../../features/skills/livingOrbitEngine';
import { AtlasReader, PathBookmark } from './AtlasReader';
import { WorkReference } from './PracticeSpread';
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

// The inner pointer advances through the eleven positions of a discipline.
// Keep the mark upright while the outer engraved limb settles.
function ReadingDial({ skill }: { skill: SkillItem }) {
  const siblings = SKILLS_DATA.filter(s => s.categoryId === skill.categoryId);
  const angle = 360 * siblings.indexOf(skill) / siblings.length;
  return (
    <span className="reading-dial" aria-hidden="true">
      <svg viewBox="-120 -100 240 200" fill="none" stroke="currentColor" strokeWidth="1.15">
        <g transform="rotate(-25)">
          <ellipse rx="116" ry="31" opacity=".52" />
          <path d="M-110-10Q-72-43 9-37T118 5" strokeDasharray="1 6" />
          <circle cx="-102" cy="-15" r="3.8" fill="currentColor" />
          <circle cx="107" cy="12" r="2" fill="currentColor" />
        </g>
        <circle r="61" fill="#090d21" stroke="#604936" />
        <circle r="56" opacity=".54" />
        <g className="reading-limb">
          <circle r="68" pathLength="110" strokeWidth="6" strokeDasharray=".26 .74" />
          <circle r="71" pathLength="11" strokeWidth="15" strokeDasharray=".045 .955" transform="rotate(-90)" />
          <circle r="81" strokeDasharray="85 6 1 6" opacity=".54" />
          <g transform={`rotate(${angle})`}>
            <path d="M0-98Q1-84 10-82Q1-81 0-68Q-1-81-10-82Q-1-84 0-98Z" fill="currentColor" />
            <path d="M-5 82L0 90L5 82L0 74Z" />
          </g>
        </g>
      </svg>
      <TechLogo id={skill.id} name={skill.name} size={42} />
    </span>
  );
}

/** Technology entry shared by the constellation and the phone layout. */
export const SkillFocusCard: React.FC<SkillFocusCardProps> = memo(
  ({ skill, backToProject, onSelectSkill, onClose, widthPx, anchorSide, isMobileLayout }) => {
    const prefersReducedMotion = useReducedMotion();
    const fromStudio = Boolean(backToProject);
    const close = useRef<HTMLButtonElement>(null);
    const category = SKILL_CATEGORIES.find(c => c.id === skill.categoryId);
    const reader = useContext(AtlasReader);
    const translation = skill.note?.zh ?? skill.insightZh;
    const translated = Boolean(translation && reader?.chinese);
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
        // The panel recentres once its text is measured. Scroll to the stable
        // stage on desktop so that a short landscape view keeps the close control.
        const area = stage ?? panel;
        const bounds = area.getBoundingClientRect();
        if (bounds.top < 80 || bounds.bottom > window.innerHeight) {
          const alignTop = fromStudio || bounds.top < 80 || bounds.height > window.innerHeight - 96;
          area.scrollIntoView({ block: alignTop ? 'start' : 'nearest', behavior });
        }
      });
      return () => cancelAnimationFrame(frame);
    }, [skill.id, reader?.path, prefersReducedMotion, fromStudio]);

    return (
      <motion.div key={skill.id} role="dialog" aria-modal="false"
        aria-labelledby="orbit-name" aria-describedby="orbit-description"
        className="orbit-insight" data-side={anchorSide} onClick={e => e.stopPropagation()}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: .35, ease: [0.16, 1, 0.3, 1] }}
        style={{ width: widthPx, '--brand': skill.brandColor } as React.CSSProperties}>
        <header>
          {backToProject ?? reader?.back ?? <span>{skill.categoryNumber} &nbsp;/&nbsp; {translated ? category?.zh : category?.title}</span>}
          <button ref={close} type="button" className="orbit-round" onClick={onClose}
            aria-label={translated ? '关闭技能说明' : 'Close technology insight'} title={translated ? '关闭 (Esc)' : 'Close (Esc)'}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M3 17 17 3" /></svg>
          </button>
        </header>
        <div className="reading-title">
          <div>
            {(backToProject || reader?.back) && <small>{skill.categoryNumber}  /  {translated ? category?.zh : category?.title}</small>}
            <h3 id="orbit-name" lang="en" data-long={skill.name.length > 15 || /\S{11}/.test(skill.name) || (isMobileLayout && /\S{10}/.test(skill.name))}>
              {skill.name}
            </h3>
          </div>
          <ReadingDial skill={skill} />
        </div>
        {reader && translation && (
          <div className="atlas-language">
            {translated && skill.note?.label && skill.note.label !== skill.name && <span>{skill.note.label}</span>}
            <i aria-hidden="true" />
            <button type="button" lang="en" aria-pressed={!translated} onClick={() => reader.changeLanguage(false)}>EN</button>
            <button type="button" lang="zh-CN" aria-pressed={translated} onClick={() => reader.changeLanguage(true)}>中文</button>
          </div>
        )}
        <p lang={translated ? 'zh-CN' : 'en'} id="orbit-description">{translated ? translation : skill.insight}</p>
        {!backToProject && !reader?.path && <WorkReference key={skill.id} skill={skill.id} />}
        <PathBookmark id={skill.id} />
        {related.length > 0 && (
          <div className="orbit-links">
            <h4>{translated ? '关联词条' : 'Related topics'} &nbsp; / &nbsp; {String(related.length).padStart(2, '0')}</h4>
            <div>
              {related.map(rel => (
                <button key={rel.id} type="button" onClick={() => onSelectSkill(rel.id)}
                  aria-label={translated ? `查看关联词条 ${rel.note?.label ?? rel.name}` : `Inspect related technology ${rel.name}`}>
                  <TechLogo id={rel.id} name={rel.name} size={16} />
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
