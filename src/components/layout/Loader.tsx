import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { GildedOrbit, PreludeSky } from '../ceremony/PreludeSky';
import { CelestialDial } from '../ceremony/CelestialDial';
import '../ceremony/ceremony.css';
import { ARRIVAL_MS, COMPLETE_MS, HANDOFF_MS, getOpeningFrame } from '../../features/opening/timeline';
import { InkReflection } from '../ceremony/InkReflection';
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

export const Loader: React.FC<LoaderProps> = ({
  onAwakenHero,
  onFinish,
}) => {
  const [language, setLanguage] = useReadingLanguage();
  const zh = language === 'zh-CN';
  const [frame, setFrame] = useState(() => getOpeningFrame(0));
  const { phase, strokeProgress, convergenceProgress, displayProgress } = frame;
  const isExiting = phase === 'EXITING';

  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const suspended = paused || hidden;
  const elapsed = useRef(0);
  const track = useRef<HTMLDivElement>(null);
  const dialRef = useRef<HTMLDivElement>(null);
  const signatureRef = useRef<HTMLDivElement>(null);

  // Measure the two independent destinations after Home becomes visible.
  // Layout offsets stay stable even halfway through the CSS transforms.
  useLayoutEffect(() => {
    if (!isExiting) return;
    const crest = document.querySelector<HTMLElement>('#home .garden-dial');
    const signature = document.querySelector<HTMLElement>('#home .garden-signature');
    if (!crest || !signature) return;

    const align = (source: HTMLElement | null, target: HTMLElement) => {
      const rect = target.getBoundingClientRect();
      if (!source?.offsetWidth || !rect.width) return;
      source.style.setProperty('--landing-x', `${rect.left + rect.width / 2 - source.offsetLeft}px`);
      source.style.setProperty('--landing-y', `${rect.top + rect.height / 2 - source.offsetTop}px`);
      source.style.setProperty('--landing-scale', String(rect.width / source.offsetWidth));
      source.style.setProperty('--landing-color', getComputedStyle(target).getPropertyValue(target === crest ? '--gilt' : '--ink'));
    };
    const place = () => {
      align(dialRef.current, crest);
      align(signatureRef.current, signature);
    };
    place();
    const observer = new ResizeObserver(place);
    if (dialRef.current) observer.observe(dialRef.current);
    if (signatureRef.current) observer.observe(signatureRef.current);
    observer.observe(crest);
    observer.observe(signature);
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', place);
    };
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
    const visibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('keydown', handleKey);
    };
  }, [finish]);

  useLayoutEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) {
      setFrame(getOpeningFrame(ARRIVAL_MS));
      const timer = window.setTimeout(() => finish(), 900);
      return () => window.clearTimeout(timer);
    }
    const handleMotionChange = () => {
      if (motion.matches) finish();
    };
    motion.addEventListener('change', handleMotionChange);

    if (suspended) return () => motion.removeEventListener('change', handleMotionChange);

    // Only count time actually played. A hidden tab and an explicit pause
    // can overlap. The deadline and the pen must resume from the same point.
    const start = performance.now() - elapsed.current;
    let animationFrameId: number;
    const updateCeremony = (now: number) => {
      if (finishedRef.current) return;
      const next = getOpeningFrame(now - start);
      if (next.phase === 'COMPLETE') {
        finish();
        return;
      }
      // Use the same sample for the pen and boat, including after a missed frame.
      track.current?.style.setProperty('--crossing', next.crossing + '%');
      // The pen needs sub-percent samples. Outside its motion only the act
      // and the integer counter are rendered by React.
      setFrame(previous => previous.phase === next.phase &&
        previous.displayProgress === next.displayProgress &&
        previous.strokeProgress === next.strokeProgress &&
        previous.convergenceProgress === next.convergenceProgress ? previous : next);
      if (next.phase === 'EXITING') {
        awaken();
        // The dial finishes on animationend, even if rendering started a frame late.
        return;
      }
      animationFrameId = requestAnimationFrame(updateCeremony);
    };

    animationFrameId = requestAnimationFrame(updateCeremony);
    const watchdog = window.setTimeout(() => finish(), COMPLETE_MS + 1000 - elapsed.current);
    return () => {
      elapsed.current = performance.now() - start;
      cancelAnimationFrame(animationFrameId);
      window.clearTimeout(watchdog);
      motion.removeEventListener('change', handleMotionChange);
    };
  }, [awaken, finish, suspended]);

  const playLabel = paused ? (zh ? '继续开场' : 'Resume intro') : (zh ? '暂停开场' : 'Pause intro');

  return (
    <div id="cinematic-loader" data-phase={phase} data-paused={suspended} role="region" aria-label={zh ? '开场' : 'Opening ceremony'}
      style={{ '--handoff': `${HANDOFF_MS}ms` } as React.CSSProperties}>
      <PreludeSky />
      <div className="opening-mark" aria-hidden="true"><span className="rb-monogram" /></div>
      <div className="opening-actions">
        <button type="button" className="opening-pause" aria-label={playLabel} title={playLabel}
          disabled={isExiting} onClick={() => setPaused(value => !value)}>
          <svg width="34" height="34" viewBox="-20 -20 40 40" aria-hidden="true" fill="none" stroke="currentColor">
            <circle r="18" strokeDasharray="1 3" opacity=".65" />
            <circle r="14" opacity=".48" />
            <path d={paused ? 'M-3-6L6 0L-3 6Z' : 'M-4-5H-2V5H-4ZM2-5H4V5H2Z'} fill="currentColor" />
          </svg>
        </button>
        <button type="button" className="opening-edition" lang={zh ? 'en' : 'zh-CN'}
          aria-label={zh ? 'Switch to English' : '切换为中文'}
          onClick={() => setLanguage(zh ? 'en' : 'zh-CN')}>
          {zh ? 'EN' : '中文'}
        </button>
        <button type="button" className="opening-skip" onClick={() => finish(true)} aria-keyshortcuts="Escape">
          {zh ? '跳过开场' : 'Skip intro'}
          <svg width="34" height="12" viewBox="0 0 34 12" aria-hidden="true">
            <path d="M0 6h32m-6-5 6 5-6 5" stroke="currentColor" fill="none" />
          </svg>
        </button>
      </div>

      <div ref={dialRef} className="opening-dial" aria-hidden="true"
        onAnimationEnd={(event) => {
          if (isExiting && event.target === event.currentTarget && event.animationName === 'land-crest') finish();
        }}>
        <CelestialDial crest />
      </div>
      <CeremonyFlower />
      <GildedOrbit />
      <div className="opening-stage" ref={signatureRef}>
        <CeremonySignature progress={strokeProgress} />
      </div>
      <CeremonyIdentity zh={zh} />
      {phase === 'CONVERGENCE' && <InkReflection progress={convergenceProgress} />}
      <CeremonyProgress track={track} zh={zh} displayProgress={displayProgress} phase={phase} />
    </div>
  );
};

export default Loader;
