import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { MoonlitSky } from '../ceremony/MoonlitSky';
import { CelestialDial } from '../ceremony/CelestialDial';
import '../ceremony/ceremony.css';
import { ARRIVAL_MS, HANDOFF_MS, getOpeningFrame } from '../../features/opening/timeline';
import { CeremonyFlower } from '../ceremony/CeremonyFlower';
import { CeremonySignature } from '../ceremony/CeremonySignature';
import { CeremonyProgress } from '../ceremony/CeremonyProgress';
import { CeremonyIdentity } from '../ceremony/CeremonyIdentity';

interface LoaderProps {
  progress?: number;
  loadingDone?: boolean;
  onAwakenHero?: () => void;
  onFinish?: (skipped?: boolean) => void;
}

// Subtle, low-count cosmic dust motes for authentic spatial depth
const COSMIC_DUST_MOTES = [
  { id: 'm1', left: '16%', top: '20%', size: 1.5, opacity: 0.22, dirX: -1, dirY: -1 },
  { id: 'm2', left: '84%', top: '18%', size: 2.0, opacity: 0.26, dirX: 1, dirY: -1 },
  { id: 'm3', left: '14%', top: '76%', size: 1.8, opacity: 0.20, dirX: -1, dirY: 1 },
  { id: 'm4', left: '86%', top: '80%', size: 2.2, opacity: 0.30, dirX: 1, dirY: 1 },
  { id: 'm5', left: '30%', top: '12%', size: 1.2, opacity: 0.16, dirX: -0.5, dirY: -1 },
  { id: 'm6', left: '70%', top: '86%', size: 1.6, opacity: 0.24, dirX: 0.8, dirY: 1 },
  { id: 'm7', left: '22%', top: '60%', size: 1.4, opacity: 0.18, dirX: -1, dirY: 0.5 },
  { id: 'm8', left: '78%', top: '36%', size: 1.8, opacity: 0.22, dirX: 1, dirY: -0.5 },
  { id: 'm9', left: '46%', top: '8%', size: 2.0, opacity: 0.28, dirX: 0, dirY: -1 },
  { id: 'm10', left: '54%', top: '92%', size: 1.5, opacity: 0.20, dirX: 0, dirY: 1 },
  { id: 'm11', left: '8%', top: '44%', size: 1.3, opacity: 0.14, dirX: -1, dirY: 0 },
  { id: 'm12', left: '92%', top: '54%', size: 1.7, opacity: 0.24, dirX: 1, dirY: 0 },
];

export const Loader: React.FC<LoaderProps> = ({
  onAwakenHero,
  onFinish,
}) => {
  const [frame, setFrame] = useState(() => getOpeningFrame(0));
  const { phase, phaseProgress, strokeProgress, convergenceProgress, climaxProgress, displayProgress } = frame;
  const isExiting = phase === 'EXITING';

  // Read the live crest once the garden is laid out, still inert under the opening.
  // The dial moves in screen space, so the same handoff works on replay and rotation.
  const dialRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!isExiting) return;
    const dial = dialRef.current;
    const crest = document.querySelector<HTMLElement>('#home .garden-dial');
    if (!dial || !crest) return;
    const place = () => {
      const rect = crest.getBoundingClientRect();
      if (!rect.width || !dial.offsetWidth) return;
      const dx = rect.left + rect.width / 2 - dial.offsetLeft;
      const dy = rect.top + rect.height / 2 - dial.offsetTop;
      dial.style.setProperty('--landing-x', `${dx}px`);
      dial.style.setProperty('--landing-y', `${dy}px`);
      dial.style.setProperty('--landing-scale', String(rect.width / dial.offsetWidth));
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [isExiting]);

  // Stable references for external callbacks
  const onAwakenHeroRef = useRef(onAwakenHero);
  const onFinishRef = useRef(onFinish);

  const heroAwakenedRef = useRef<boolean>(false);
  const finishedRef = useRef<boolean>(false);

  useEffect(() => {
    onAwakenHeroRef.current = onAwakenHero;
    onFinishRef.current = onFinish;
  }, [onAwakenHero, onFinish]);

  const awaken = React.useCallback(() => {
    if (heroAwakenedRef.current) return;
    heroAwakenedRef.current = true;
    onAwakenHeroRef.current?.();
  }, []);

  const finish = React.useCallback((skipped = false) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    awaken();
    onFinishRef.current?.(skipped);
  }, [awaken]);

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish(true);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [finish]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) {
      setFrame(getOpeningFrame(ARRIVAL_MS));
      const timer = window.setTimeout(() => finish(), 1200);
      return () => window.clearTimeout(timer);
    }
    const handleMotionChange = () => {
      if (motion.matches) finish();
    };
    motion.addEventListener('change', handleMotionChange);

    const start = performance.now();
    let animationFrameId: number;
    const updateCeremony = (now: number) => {
      if (finishedRef.current) return;
      const next = getOpeningFrame(now - start);
      if (next.phase === 'COMPLETE') {
        finish();
        return;
      }
      setFrame(next);
      if (next.phase === 'EXITING') {
        awaken();
        // The dial finishes on animationend, even if rendering started a frame late.
        return;
      }
      animationFrameId = requestAnimationFrame(updateCeremony);
    };

    animationFrameId = requestAnimationFrame(updateCeremony);
    const watchdog = window.setTimeout(() => finish(), 8500);
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.clearTimeout(watchdog);
      motion.removeEventListener('change', handleMotionChange);
    };
  }, [awaken, finish]);

  // Spatial response variables during climax (Space reacts in unison with the rose)
  const climaxT = Math.max(0, Math.min(1, climaxProgress));
  const spaceExpansion = 1.0 + Math.sin(climaxT * Math.PI) * 0.04;
  const atmoBloomOpacity =
    phase === 'CLIMAX' || phase === 'SILENCE' || phase === 'ARRIVAL'
      ? 0.35 + Math.sin(climaxT * Math.PI) * 0.25
      : phase === 'VOID'
      ? 0.04
      : 0.18;

  // Dust mote displacement during climax (outward drift)
  const dustDisplacement = Math.sin(climaxT * Math.PI) * 14;

  return (
    <div
      id="cinematic-loader"
      className="fixed inset-0 w-screen h-screen flex flex-col justify-center items-center z-[99999] select-none overflow-hidden"
      style={{ '--handoff': `${HANDOFF_MS}ms` } as React.CSSProperties}
      data-phase={phase}
      role="region"
      aria-label="Opening ceremony"
    >
      {/* ─────────────────────────────────────────────────────────────
          1. DEEP OBSIDIAN COSMIC SPACE LAYER (Act I & Background)
         ───────────────────────────────────────────────────────────── */}
      <div
        className="opening-space absolute inset-0 pointer-events-none select-none z-0 will-change-transform transition-transform duration-1000 ease-out"
        style={{
          background:
            'radial-gradient(ellipse at 50% 44%, #1a0e2a 0%, #080519 46%, #02000c 93%)',
          transform: `scale(${spaceExpansion})`,
        }}
        aria-hidden="true"
      />

      <MoonlitSky light="night" />
      {/* ─────────────────────────────────────────────────────────────
          2. DELICATE COSMIC DUST MOTES (Spatial depth only, no spam)
         ───────────────────────────────────────────────────────────── */}
      <div className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden" aria-hidden="true">
        {COSMIC_DUST_MOTES.map((m) => (
          <div
            key={m.id}
            className="absolute rounded-full bg-purple-200 pointer-events-none will-change-transform"
            style={{
              left: m.left,
              top: m.top,
              width: `${m.size}px`,
              height: `${m.size}px`,
              opacity: m.opacity * (phase === 'VOID' ? 0.35 : 1),
              filter: 'blur(0.4px)',
              transform: `translate3d(${m.dirX * dustDisplacement}px, ${m.dirY * dustDisplacement}px, 0)`,
              transition: 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.8s ease',
            }}
          />
        ))}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. RESPONSIVE ATMOSPHERIC CORE (Breathes at Climax)
         ───────────────────────────────────────────────────────────── */}
      <div
        className="absolute w-[360px] sm:w-[480px] md:w-[560px] aspect-square rounded-full mix-blend-screen pointer-events-none select-none z-0 will-change-transform transition-all duration-700 ease-out"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(147, 51, 234, 0.20) 0%, rgba(225, 29, 72, 0.08) 40%, transparent 68%)',
          filter: 'blur(48px)',
          opacity: atmoBloomOpacity,
          transform: `scale(${spaceExpansion * 1.06})`,
        }}
        aria-hidden="true"
      />

      <button type="button" className="opening-skip" onClick={() => finish(true)}>
        Skip intro
        <svg width="34" height="12" viewBox="0 0 34 12" aria-hidden="true">
          <path d="M0 6h32m-6-5 6 5-6 5" stroke="currentColor" fill="none" />
        </svg>
      </button>

      <div
        ref={dialRef}
        className="opening-dial"
        aria-hidden="true"
        onAnimationEnd={(event) => {
          if (isExiting && event.target === event.currentTarget && event.animationName === 'land-crest') finish();
        }}
      >
        <CelestialDial crest />
      </div>
      <div className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-[46%] z-[3] pointer-events-none">
        <CeremonyFlower
          phase={phase}
          phaseProgress={phaseProgress}
          climaxProgress={climaxProgress}
          convergenceProgress={convergenceProgress}
          isExiting={isExiting}
        />
      </div>

      <div className="opening-stage absolute z-10">
        <div
          className="relative flex flex-col items-center"
          style={{
            transform: isExiting ? 'translateY(-28px) scale(.82)' : `scale(${spaceExpansion})`,
            transition: 'transform .75s cubic-bezier(.16,1,.3,1)',
          }}
        >
          <CeremonySignature
            progress={strokeProgress}
            phase={phase}
            climaxProgress={climaxProgress}
            convergenceProgress={convergenceProgress}
          />
        </div>
      </div>
      <div className="opening-identity absolute z-10">
        <CeremonyIdentity phase={phase} climaxProgress={climaxProgress} />
      </div>
      <div className="opening-progress">
        <CeremonyProgress displayProgress={displayProgress} phase={phase} />
      </div>
      {isExiting && <div className="opening-flash" aria-hidden="true" />}
    </div>
  );
};

export default Loader;
