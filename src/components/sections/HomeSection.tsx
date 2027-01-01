import { untilInterrupted } from '../../features/scroll/chapterTravel';
import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import './garden.css';
import { GardenLetter } from './GardenLetter';
import { GardenHorizon } from './GardenHorizon';
import { GardenLightSwitch } from './GardenLightSwitch';
import { SIGNATURE_STROKE_DEFS } from '../ceremony/signatureGeometry';
import { PaperBoat } from '../ceremony/PaperBoat';
import { CelestialDial } from '../ceremony/CelestialDial';
import { GardenArtwork, GardenPlate, TulipEngraving } from './GardenPlate';
import {
  computeHeroMouseParallax,
  computeHeroParallaxMetrics,
  computeMagneticCtaOffset,
} from '../../features/scroll/heroParallax';
import {
  getReducedMotionPreference,
  useDeviceCapabilities,
} from '../../hooks/useDeviceCapabilities';

interface HomeSectionProps {
  onNavigate?: (targetId: string) => void;
  isAwake?: boolean;
  onReplay?: () => void;
  moonlit?: boolean;
  onToggleMoonlight?: () => void;
  onLakeReady?: () => void;
  onPrepareStudio?: () => string | undefined;
  onReadJournal?: (language: 'en' | 'zh-CN') => void;
}

interface BotanicalMote {
  id: number;
  left: string;
  top: string;
  sizePx: number;
  color: string;
  duration: string;
  delay: string;
  blurPx: number;
}

// Sparse, organic dew & sunlit pollen motes anchored gently near tulip blooms
const BOTANICAL_MOTES: readonly BotanicalMote[] = [
  { id: 1, left: '16%', top: '62%', sizePx: 5, color: 'rgba(255, 248, 220, 0.72)', duration: '15s', delay: '0s', blurPx: 1 },
  { id: 2, left: '24%', top: '44%', sizePx: 4, color: 'rgba(243, 232, 255, 0.65)', duration: '18s', delay: '-4s', blurPx: 1 },
  { id: 3, left: '34%', top: '74%', sizePx: 6, color: 'rgba(254, 240, 199, 0.58)', duration: '21s', delay: '-8s', blurPx: 1.5 },
  { id: 4, left: '43%', top: '34%', sizePx: 3.5, color: 'rgba(255, 255, 255, 0.75)', duration: '16s', delay: '-2s', blurPx: 0.5 },
  { id: 5, left: '59%', top: '36%', sizePx: 4, color: 'rgba(233, 213, 255, 0.65)', duration: '19s', delay: '-11s', blurPx: 1 },
  { id: 6, left: '68%', top: '66%', sizePx: 6.5, color: 'rgba(254, 243, 199, 0.52)', duration: '22s', delay: '-5s', blurPx: 1.5 },
  { id: 7, left: '78%', top: '51%', sizePx: 4.5, color: 'rgba(252, 231, 243, 0.68)', duration: '17s', delay: '-13s', blurPx: 1 },
  { id: 8, left: '86%', top: '72%', sizePx: 5, color: 'rgba(255, 251, 235, 0.6)', duration: '20s', delay: '-7s', blurPx: 1.5 },
  { id: 9, left: '51%', top: '81%', sizePx: 4, color: 'rgba(245, 208, 254, 0.55)', duration: '16s', delay: '-9s', blurPx: 1 },
];

export const HomeSection: React.FC<HomeSectionProps> = memo(({
  onNavigate,
  isAwake = true,
  onReplay,
  onReadJournal,
  onLakeReady,
  onPrepareStudio,
  moonlit = false,
  onToggleMoonlight,
}) => {
  const [language] = useReadingLanguage();
  const zh = language === 'zh-CN';
  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const bgPictureRef = useRef<HTMLDivElement>(null);
  const motesLayerRef = useRef<HTMLDivElement>(null);
  const foregroundRef = useRef<HTMLDivElement>(null);
  const horizonRef = useRef<HTMLDivElement>(null);
  const bottomGradientRef = useRef<HTMLDivElement>(null);
  const titlePlaneRef = useRef<HTMLDivElement>(null);
  const dialRef = useRef<HTMLDivElement>(null);
  const signaturePlaneRef = useRef<HTMLDivElement>(null);
  const studioCtaRef = useRef<HTMLButtonElement>(null);
  const stopGlint = useRef<() => void>(() => {});
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTransitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { hasCoarsePointer, prefersReducedMotion } = useDeviceCapabilities();

  const [isHeroInView, setIsHeroInView] = useState<boolean>(true);
  const [paintGarden, setPaintGarden] = useState(() =>
    typeof window === 'undefined' || !['#skills', '#contact', '#elsewhere'].includes(window.location.hash));
  useEffect(() => {
    if (paintGarden || !sectionRef.current) return;
    // Warm the watercolour as the visitor returns through Studio. Keep its
    // geometry in place so late image loading never moves a chapter target.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setPaintGarden(true);
    }, { rootMargin: '520px 0px 0px' });
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [paintGarden]);
  const [ticketProof, setTicketProof] = useState<string>();
  const prepareTicket = (preview: boolean) => {
    // Touch also fires pointerenter on the way to a vertical swipe.
    // Only a genuine preview or a committed visit should ask for full art.
    if (preview) setTicketProof(onPrepareStudio?.());
  };
  const [prepareMoonrise, setPrepareMoonrise] = useState(false);
  const requestMoonrise = useCallback(() => setPrepareMoonrise(true), []);

  // Independent, zero-React-render Hero scroll parallax & visibility pausing
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!paintGarden || !sectionEl || typeof window === 'undefined') return;

    const reduced = prefersReducedMotion || getReducedMotionPreference();
    let isIntersecting = true;
    let rafId: number | null = null;
    let lastAppliedScroll = -1;
    let lastAppliedHeight = -1;
    // Keep scroll writes local to the layers that actually move. A variable on
    // #home would otherwise cascade through hundreds of unrelated SVG nodes.
    const plate = sectionEl.querySelector<HTMLElement>('.garden-plate')!;
    const sky = plate.querySelector<HTMLElement>('.garden-sky')!;
    const wash = sectionEl.querySelector<HTMLElement>('.garden-paper')!;
    const lights = sectionEl.querySelector<HTMLElement>('.garden-starlight')!;
    const inscription = sectionEl.querySelector<SVGElement>('.garden-interlude')!;
    const ferry = sectionEl.querySelector<SVGElement>('.garden-ferry')!;
    const controls = sectionEl.querySelector<HTMLElement>('.garden-controls')!;

    const applyHeroParallax = (force = false) => {
      const currentScroll = reduced
        ? 0
        : window.scrollY || document.documentElement.scrollTop || 0;
      const viewportH = window.innerHeight || 900;

      if (!force && currentScroll === lastAppliedScroll && viewportH === lastAppliedHeight) {
        return;
      }
      lastAppliedScroll = currentScroll;
      lastAppliedHeight = viewportH;

      const m = computeHeroParallaxMetrics(currentScroll, viewportH);

      sectionEl.style.backgroundColor = hasCoarsePointer && m.dayToNightProgress > .2 ? '#06040f' : m.sectionBackgroundColor;
      const light = 1 - m.dayToNightProgress;
      if (!hasCoarsePointer) sectionEl.style.setProperty('--edge-light', String(light));
      plate.style.opacity = wash.style.opacity = lights.style.opacity = String(light);
      ferry.style.opacity = String(m.heroOpacity);
      inscription.style.opacity = String(m.inscriptionOpacity);
      controls.style.visibility = m.inscriptionOpacity > 0 ? 'hidden' : 'inherit';
      controls.style.opacity = String(Math.max(0, Math.min(1, (light - .62) * 10)));
      sky.style.setProperty('--sky-y', `${m.nebulaOffsetY}px`);

      if (bgLayerRef.current) {
        bgLayerRef.current.style.transform = `translate3d(0, ${m.bgParallaxY}px, 0)`;
        // Composite the wash on touch screens without re-filtering the
        // full-resolution watercolour and every gold line during a swipe.
        if (hasCoarsePointer) {
          bgLayerRef.current.style.opacity = String(m.bgBrightness);
          bgLayerRef.current.style.filter = 'none';
        } else {
          bgLayerRef.current.style.opacity = '1';
          bgLayerRef.current.style.filter = `saturate(${m.bgSaturate}) brightness(${m.bgBrightness})`;
        }
      }

      if (foregroundRef.current) {
        foregroundRef.current.style.transform = `translate3d(0, ${m.textParallaxY}px, 0) scale(${m.heroScale})`;
        foregroundRef.current.style.opacity = String(m.heroOpacity);
        foregroundRef.current.style.filter = !hasCoarsePointer && m.heroBlurPx ? `blur(${m.heroBlurPx}px)` : 'none';
        foregroundRef.current.style.visibility = m.heroOpacity === 0 ? 'hidden' : 'visible';
      }

      if (horizonRef.current) {
        horizonRef.current.style.opacity = String(m.horizonOpacity);
        horizonRef.current.style.setProperty('--sunset', String(m.sunsetProgress));
      }
      if (bottomGradientRef.current) {
        const veil = bottomGradientRef.current.style;
        veil.opacity = String(m.bottomGradientOpacity);
        veil.transform = 'scaleY(' + (1 - light * 48 / 68) + ')';
      }
    };

    const scheduleParallaxFrame = () => {
      if (!isIntersecting || document.visibilityState === 'hidden' || rafId !== null) {
        return;
      }
      rafId = requestAnimationFrame(() => {
        rafId = null;
        applyHeroParallax();
      });
    };

    // Touch has no pointer listener to detach. Pause its CSS in place
    // instead of rendering the whole garden as the first print goes by.
    const syncVisibility = () => {
      const visible = isIntersecting && !document.hidden;
      sectionEl.classList.toggle('hero-offscreen-paused', !visible);
      if (!hasCoarsePointer) setIsHeroInView(visible);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        const wasIntersecting = isIntersecting;
        isIntersecting = entry.isIntersecting;
        syncVisibility();
        if (isIntersecting || wasIntersecting) {
          applyHeroParallax(true);
        }
      },
      { threshold: 0, rootMargin: '40px 0px' }
    );
    observer.observe(sectionEl);

    const handleVisibilityChange = () => {
      syncVisibility();
      if (document.visibilityState === 'visible' && isIntersecting) {
        applyHeroParallax(true);
      } else if (document.visibilityState === 'hidden' && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleResize = () => {
      scheduleParallaxFrame();
    };

    applyHeroParallax(true);
    window.addEventListener('scroll', scheduleParallaxFrame, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleParallaxFrame);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [prefersReducedMotion, hasCoarsePointer, paintGarden]);

  // Subtle multi-plane pointer parallax & magnetic CTA interaction (fine pointer desktop/laptop only)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!paintGarden || !sectionEl || typeof window === 'undefined') return;
    if (prefersReducedMotion || hasCoarsePointer || !isHeroInView) {
      return;
    }

    let rafId: number | null = null;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentBgX = 0;
    let currentBgY = 0;
    let currentNebulaX = 0;
    let currentNebulaY = 0;
    let currentTitleX = 0;
    let currentTitleY = 0;
    let currentSigX = 0;
    let currentSigY = 0;
    let currentFgX = 0;
    let currentFgY = 0;
    let currentCtaX = 0;
    let currentCtaY = 0;
    let currentInnerX = 0;
    let currentInnerY = 0;
    let pointerActive = false;
    // Sample geometry once per pointer/viewport change, never during inertial settling.
    let rectDirty = true;
    let buttonRect: DOMRect | undefined;
    const dial = dialRef.current;
    let pullX = 0;
    let pullY = 0;

    const resetMagneticStyles = () => {
      const btn = studioCtaRef.current;
      if (!btn) return;
      btn.style.setProperty('--cta-tx', '0px');
      btn.style.setProperty('--cta-ty', '0px');
      btn.style.setProperty('--cta-ix', '0px');
      btn.style.setProperty('--cta-iy', '0px');
      btn.style.setProperty('--cta-spot-x', '50%');
      btn.style.setProperty('--cta-spot-y', '50%');
    };

    const tick = () => {
      rafId = null;
      if (document.hidden) return;
      const btn = studioCtaRef.current;
      if (btn && pointerActive && rectDirty) {
        buttonRect = btn.getBoundingClientRect();
        if (dial) {
          const rect = dial.getBoundingClientRect();
          const dx = targetX - rect.left - rect.width / 2;
          const dy = targetY - rect.top - rect.height / 2;
          dial.style.setProperty('--gleam-angle', `${Math.atan2(dy, dx)}rad`);
          dial.style.setProperty('--gleam', String(Math.max(0, 1 - Math.hypot(dx, dy) / (rect.width * 1.65))));
        }
        rectDirty = false;
      }
      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;

      const planeTargets = pointerActive
        ? computeHeroMouseParallax({
            pointerX: targetX,
            pointerY: targetY,
            viewportWidth: vw,
            viewportHeight: vh,
            prefersReducedMotion,
          })
        : {
            bgX: 0,
            bgY: 0,
            nebulaX: 0,
            nebulaY: 0,
            titleX: 0,
            titleY: 0,
            signatureX: 0,
            signatureY: 0,
            foregroundX: 0,
            foregroundY: 0,
          };

      const lerpFactor = pointerActive ? 0.14 : 0.1;
      currentBgX += (planeTargets.bgX - currentBgX) * lerpFactor;
      currentBgY += (planeTargets.bgY - currentBgY) * lerpFactor;
      currentNebulaX += (planeTargets.nebulaX - currentNebulaX) * lerpFactor;
      currentNebulaY += (planeTargets.nebulaY - currentNebulaY) * lerpFactor;
      currentTitleX += (planeTargets.titleX - currentTitleX) * lerpFactor;
      currentTitleY += (planeTargets.titleY - currentTitleY) * lerpFactor;
      currentSigX += (planeTargets.signatureX - currentSigX) * lerpFactor;
      currentSigY += (planeTargets.signatureY - currentSigY) * lerpFactor;
      currentFgX += (planeTargets.foregroundX - currentFgX) * lerpFactor;
      currentFgY += (planeTargets.foregroundY - currentFgY) * lerpFactor;

      if (bgPictureRef.current) {
        bgPictureRef.current.style.transform = `translate3d(${currentBgX.toFixed(2)}px, ${currentBgY.toFixed(2)}px, 0) scale(1.025)`;
      }
      sectionEl.style.setProperty('--nebula-mx', `${currentNebulaX.toFixed(2)}px`);
      sectionEl.style.setProperty('--nebula-my', `${currentNebulaY.toFixed(2)}px`);
      if (titlePlaneRef.current) {
        titlePlaneRef.current.style.transform = `translate3d(${currentTitleX.toFixed(2)}px, ${currentTitleY.toFixed(2)}px, 0)`;
      }
      if (signaturePlaneRef.current) {
        signaturePlaneRef.current.style.transform = `translate3d(${currentSigX.toFixed(2)}px, ${currentSigY.toFixed(2)}px, 0)`;
      }
      if (motesLayerRef.current) {
        motesLayerRef.current.style.transform = `translate3d(${currentFgX.toFixed(2)}px, ${currentFgY.toFixed(2)}px, 0)`;
      }

      if (btn) {
        if (pointerActive && buttonRect) {
          const rect = buttonRect;
          const mag = computeMagneticCtaOffset({
            pointerX: targetX,
            pointerY: targetY,
            rectLeft: rect.left,
            rectTop: rect.top,
            rectWidth: rect.width,
            rectHeight: rect.height,
            prefersReducedMotion,
          });
          pullX = mag.translateX;
          pullY = mag.translateY;
          const ctaLerp = mag.isNear ? 0.24 : 0.14;
          currentCtaX += (mag.translateX - currentCtaX) * ctaLerp;
          currentCtaY += (mag.translateY - currentCtaY) * ctaLerp;
          currentInnerX += (mag.innerX - currentInnerX) * ctaLerp;
          currentInnerY += (mag.innerY - currentInnerY) * ctaLerp;
          btn.style.setProperty('--cta-spot-x', `${mag.spotXPercent}%`);
          btn.style.setProperty('--cta-spot-y', `${mag.spotYPercent}%`);
        } else {
          pullX = pullY = 0;
          currentCtaX *= 0.85;
          currentCtaY *= 0.85;
          currentInnerX *= 0.85;
          currentInnerY *= 0.85;
        }
        btn.style.setProperty('--cta-tx', `${currentCtaX.toFixed(2)}px`);
        btn.style.setProperty('--cta-ty', `${currentCtaY.toFixed(2)}px`);
        btn.style.setProperty('--cta-ix', `${currentInnerX.toFixed(2)}px`);
        btn.style.setProperty('--cta-iy', `${currentInnerY.toFixed(2)}px`);
      }

      const stillSettling =
        Math.abs(planeTargets.nebulaX - currentNebulaX) > 0.08 ||
        Math.abs(planeTargets.nebulaY - currentNebulaY) > 0.08 ||
        Math.abs(planeTargets.foregroundX - currentFgX) > 0.08 ||
        Math.abs(planeTargets.foregroundY - currentFgY) > 0.08 ||
        Math.abs(pullX - currentCtaX) > 0.08 ||
        Math.abs(pullY - currentCtaY) > 0.08;

      if (stillSettling) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      rectDirty = true;
      pointerActive = true;
      targetX = e.clientX;
      targetY = e.clientY;
      scheduleTick();
    };

    const handlePointerLeave = () => {
      pointerActive = false;
      dial?.style.removeProperty('--gleam');
      scheduleTick();
    };

    window.addEventListener('scroll', handlePointerLeave, { passive: true });
    window.addEventListener('resize', handlePointerLeave);
    document.addEventListener('visibilitychange', handlePointerLeave);
    sectionEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    sectionEl.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      window.removeEventListener('scroll', handlePointerLeave);
      window.removeEventListener('resize', handlePointerLeave);
      document.removeEventListener('visibilitychange', handlePointerLeave);
      for (const plane of [bgPictureRef, titlePlaneRef, signaturePlaneRef, motesLayerRef]) {
        plane.current?.style.removeProperty('transform');
      }
      sectionEl.style.removeProperty('--nebula-mx');
      sectionEl.style.removeProperty('--nebula-my');
      sectionEl.removeEventListener('pointermove', handlePointerMove);
      sectionEl.removeEventListener('pointerleave', handlePointerLeave);
      dial?.style.removeProperty('--gleam');
      dial?.style.removeProperty('--gleam-angle');
      resetMagneticStyles();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [hasCoarsePointer, isHeroInView, prefersReducedMotion, paintGarden]);

  // Clean up transition timers on unmount
  useEffect(() => {
    return () => {
      stopGlint.current();
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
      if (resetTransitionTimerRef.current) clearTimeout(resetTransitionTimerRef.current);
    };
  }, []);

  const navigateToStudioWithCeremony = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    if (resetTransitionTimerRef.current) clearTimeout(resetTransitionTimerRef.current);

    stopGlint.current();
    const reduced = prefersReducedMotion || getReducedMotionPreference();
    const keyboard = event.detail === 0;
    const enter = () => {
      stopGlint.current();
      const studio = document.getElementById('studio');
      if (onNavigate) {
        onNavigate('studio');
      } else if (studio) {
        const inset = parseFloat(getComputedStyle(studio).scrollMarginTop) || 0;
        const top = window.scrollY + studio.getBoundingClientRect().top - inset;
        window.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
      }
      // Let arrow keys work on arrival, unless focus moved during the glint.
      if (keyboard && document.activeElement === studioCtaRef.current) {
        studio?.querySelector<HTMLElement>('.studio-window')?.focus({ preventScroll: true });
      }
    };

    // The glint only changes paint. Keep the garden tree out of this tap.
    const garden = sectionRef.current;
    const clearGlint = () => { if (garden) delete garden.dataset.transitioning; };
    if (reduced) {
      clearGlint();
      enter();
      return;
    }

    stopGlint.current = untilInterrupted(() => {
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
      if (resetTransitionTimerRef.current) clearTimeout(resetTransitionTimerRef.current);
      clearGlint();
    });
    // Touch already saw the ticket depress. Let the brass glint travel
    // with the scroll, which can still be interrupted by the next gesture.
    if (hasCoarsePointer && !keyboard) enter();
    else transitionTimerRef.current = setTimeout(enter, 220);
    // On touch, measure the destination before changing the ticket styles.
    if (garden) garden.dataset.transitioning = 'studio';
    resetTransitionTimerRef.current = setTimeout(clearGlint, 950);
  }, [hasCoarsePointer, onNavigate, prefersReducedMotion]);

  const handleScrollCueClick = useCallback(() => {
    if (onNavigate) {
      onNavigate('studio');
      return;
    }
    const studioEl = document.getElementById('studio');
    if (studioEl) {
      const offset10vh = window.innerHeight * 0.1;
      const targetY = Math.max(0, studioEl.offsetTop - offset10vh);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }, [onNavigate]);

  return (
    <section
      id="home"
      tabIndex={-1}
      data-awake={isAwake}
      data-moonlit={moonlit}
      ref={sectionRef}
      className="garden relative w-full overflow-hidden box-border select-none flex items-center justify-center motion-safe:transition-[background-color] duration-500"
      style={{
        backgroundColor: '#ebe8e1',
        contentVisibility: paintGarden ? undefined : 'auto',
      }}
      aria-label={zh ? 'Rocky Babcock 的花园' : 'Hero section — Rocky Babcock'}
    >
      {/* Distant Layer: Original Watercolor Tulip Garden Artwork + Subtle Pointer Depth */}
      <div
        ref={bgLayerRef}
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-[1] overflow-hidden"
        style={{
          transform: 'translate3d(0, 0px, 0)',
          filter: 'saturate(1) brightness(1)',
          willChange: hasCoarsePointer ? 'transform, opacity' : 'transform, filter',
        }}
        aria-hidden="true"
      >
        <div
          ref={bgPictureRef}
          className="w-full h-full will-change-transform"
          style={{ transform: 'translate3d(0px, 0px, 0) scale(1.025)' }}
        >
          <div className="garden-print">
            {paintGarden && <GardenArtwork onLakeReady={onLakeReady} prepareMoonrise={prepareMoonrise || moonlit} />}
          </div>
        </div>
      </div>

      {/* Mid-Distant Layer: Botanical Natural Sunlight & Canopy Petal Shadow Drift */}
      <div
        className="absolute inset-0 pointer-events-none select-none z-[2] overflow-hidden"
        data-botanical-atmosphere="true"
        aria-hidden="true"
      >
        <div
          className="absolute -top-[15%] -left-[10%] w-[75%] h-[65%] botanical-sunlight-shift mix-blend-soft-light"
          style={{
            background:
              'radial-gradient(ellipse 68% 60% at 38% 35%, rgba(255, 251, 235, 0.72) 0%, rgba(254, 243, 199, 0.28) 45%, transparent 78%)',
          }}
        />
        <div
          className="absolute -bottom-[10%] -left-[8%] w-[52%] h-[52%] botanical-petal-shadow mix-blend-multiply"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 32% 72%, rgba(49, 46, 129, 0.16) 0%, rgba(88, 28, 135, 0.08) 50%, transparent 78%)',
          }}
        />
      </div>

      <div className="garden-paper" aria-hidden="true" />
      <div className="garden-nocturne" aria-hidden="true" />
      {paintGarden && <GardenPlate />}
      <div className="garden-starlight" aria-hidden="true">
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
          <g fill="none" stroke="currentColor" strokeWidth=".85">
            <path d="M-25 42Q720 480 1465 42" />
            <path d="M-25 28Q720 501 1465 28" strokeDasharray="1 6" />
            <path d="M-25 95Q720 478 1465 95" opacity=".45" />
          </g>
        </svg>
        {[.135, .31, .5, .69, .865].map((t, i) => (
          <i key={t} style={{
            left: `${(1490 * t - 25) / 14.4}%`,
            top: `${(42 + 876 * t * (1 - t)) / 3.2}%`,
            animationDelay: `${-i * 1.7}s`,
          }} />
        ))}
      </div>

      {/* Sunlit pollen and diffuse dew at two focal distances. */}
      <div
        ref={motesLayerRef}
        className="absolute inset-0 pointer-events-none select-none z-[5] overflow-hidden will-change-transform"
        aria-hidden="true"
      >
        {paintGarden && BOTANICAL_MOTES.map((mote) => (
          <i
            key={`pollen-${mote.id}`}
            className="garden-pollen botanical-mote-drift"
            style={{
              right: mote.left,
              top: `calc(${mote.top} - 8%)`,
              ['--mote-duration' as string]: mote.duration,
              ['--mote-delay' as string]: mote.delay,
            }}
          />
        ))}
        {paintGarden && BOTANICAL_MOTES.map((mote) => (
          <span
            key={mote.id}
            className="absolute rounded-full botanical-mote-drift"
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.sizePx}px`,
              height: `${mote.sizePx}px`,
              background: `radial-gradient(circle, ${mote.color} 0%, transparent 72%)`,
              filter: `blur(${mote.blurPx}px)`,
              ['--mote-duration' as string]: mote.duration,
              ['--mote-delay' as string]: mote.delay,
            }}
          />
        ))}
      </div>

      <div ref={foregroundRef} className="garden-foreground">
        {onReadJournal && <GardenLetter onReadJournal={onReadJournal} />}
        <GardenLightSwitch moonlit={moonlit} onToggle={onToggleMoonlight} onPrepare={requestMoonrise} />
        <div className="garden-composition">
          <div className="garden-seal">
            <svg className="garden-arc" aria-hidden="true" viewBox="0 0 800 130" fill="none" stroke="currentColor">
              <path d="M0 73C140 65 244 12 353 10M447 10C556 12 660 65 800 73" strokeWidth=".75" />
              <path d="M0 78C140 70 244 17 353 15M447 15C556 17 660 70 800 78" strokeDasharray="1 5" />
              {[65,202,598,735].map(x => <circle key={x} cx={x} cy={x===65 || x===735 ? 66 : 37} r="2" fill="currentColor" />)}
            </svg>
            <TulipEngraving />
            <div ref={dialRef} className="garden-dial"><CelestialDial crest /></div>
            <TulipEngraving />
            <div ref={signaturePlaneRef} className="garden-signature">
              <svg viewBox="0 0 1150 360" fill="none" stroke="currentColor" strokeWidth="5.6"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {SIGNATURE_STROKE_DEFS.map(({ id, pathD }) => <path key={id} d={pathD} />)}
              </svg>
            </div>
          </div>
          <div className="garden-title-plane" ref={titlePlaneRef}>
            <h1 className="garden-name" aria-label="Rocky Babcock">
              <span>rocky</span>{' '}<span>babcock</span>
            </h1>
          </div>
          <p className="garden-profession">
            <span>{zh ? '创意技术' : 'Creative technologist'}</span> <em>&amp;</em> <span>{zh ? '前端开发' : 'Frontend developer'}</span>
          </p>
          <svg viewBox="-74 -10 148 20" className="garden-ornament" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth=".85">
            <path d="M-74 0H-21Q-12 0-9-4L-5 0L-9 4Q-12 0-21 0M74 0H21Q12 0 9-4L5 0L9 4Q12 0 21 0" />
            <path d="M0-8Q.7-1 5 0Q.7 1 0 8Q-.7 1-5 0Q-.7-1 0-8" fill="currentColor" />
          </svg>
          <div className="garden-motto">
            {zh ? <p lang="zh-CN">写有呼吸的代码，造看得见光的界面。</p> : (
              <p lang="en">Code with breath <span aria-hidden="true">·</span> Interfaces that see light</p>
            )}
          </div>
          <div className="garden-action">
            <button
              ref={studioCtaRef}
              type="button"
              onPointerEnter={event => prepareTicket(event.pointerType !== 'touch')}
              onFocus={event => prepareTicket(event.currentTarget.matches(':focus-visible'))}
              onClick={navigateToStudioWithCeremony}
              className="garden-enter clickable"
              aria-label={zh ? '进入展厅' : 'Enter the Studio'}
            >
              <span className="garden-inlay" aria-hidden="true" />
              <span className="ticket-mark" aria-hidden="true">
                {ticketProof && <img key={ticketProof} src={ticketProof} alt="" width="40" height="40" draggable={false}
                  onLoad={event => { event.currentTarget.dataset.ready = 'true'; }} />}
                <svg width="36" height="36" viewBox="-20 -20 40 40" fill="none" stroke="currentColor" strokeWidth=".65">
                  <circle r="16" strokeDasharray=".8 2" strokeWidth="2" />
                  <circle r="13.5" /><ellipse rx="11" ry="5" transform="rotate(-38)" />
                  <ellipse rx="5" ry="11" transform="rotate(-38)" />
                  <path d="M0-13Q1-1 9 0Q1 1 0 13Q-1 1-9 0Q-1-1 0-13" fill="currentColor" />
                </svg>
              </span>
              <span className="garden-label">
                <span>{zh ? '进入展厅' : 'Enter the Studio'}</span>
                <svg width="40" height="20" viewBox="0 0 40 20" aria-hidden="true">
                  <path d="M1 10H38M29 3Q32 9 39 10Q32 11 29 17" stroke="currentColor" strokeWidth="1.25" fill="none" />
                  <path d="M0 10L6 7L11 10L6 13Z" fill="currentColor" />
                </svg>
              </span>
            </button>
          </div>
        </div>
        <div className="garden-controls">
          {onReplay && (
            <button type="button" id="replay-intro" onClick={onReplay}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M3 5v6h6M3 11a9 9 0 1 1 2 7" />
              </svg>
              <span>{zh ? '重播开场' : 'Replay intro'}</span>
            </button>
          )}
          <button type="button" className="garden-scroll" onClick={handleScrollCueClick} aria-label={zh ? '向下浏览作品' : 'Scroll down to explore Studio'}>
            <span>{zh ? '向下探索' : 'Scroll to explore'}</span>
            <svg viewBox="0 0 18 52" width="18" height="52" aria-hidden="true">
              <path d="M9 0V28L16 38L9 48L2 38L9 28" stroke="currentColor" fill="none" />
              <path d="M9 29Q9 37 14 38Q9 39 9 47Q9 39 4 38Q9 37 9 29Z" fill="currentColor" />
              <circle cx="9" cy="51" r="1" fill="currentColor" />
            </svg>
          </button>
          <button type="button" className="garden-contact" onClick={() => onNavigate?.('contact')} aria-label={zh ? '联系 Rocky 洽谈合作' : 'Contact Rocky for collaboration'}>
            <span>{zh ? '联系我' : 'Get in touch'}</span>
            <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" fill="none" aria-hidden="true">
              <path d="M2 14 14 2M3 2h11v11" />
            </svg>
          </button>
        </div>
      </div>

      <div ref={bottomGradientRef} className="garden-veil" aria-hidden="true" />
      <svg className="garden-ferry" viewBox="-68 -34 136 80" fill="none" aria-hidden="true">
        <PaperBoat garden />
      </svg>
      <div ref={horizonRef} className="garden-horizon" aria-hidden="true"><GardenHorizon /></div>
      <svg className="garden-interlude" viewBox="0 0 400 52" fill="none" aria-hidden="true">
        <defs><path id="garden-arc" d="M4 17 Q200 62 396 17" /></defs>
        <path d="M8 25 Q200 70 392 25" stroke="currentColor" opacity=".5" strokeWidth=".7" />
        <text fill="currentColor" textAnchor="middle">
          <textPath href="#garden-arc" startOffset="26%">{zh ? '暮色入湖' : 'LAST LIGHT'}</textPath>
          <textPath href="#garden-arc" startOffset="78%">{zh ? '初星升起' : 'FIRST STAR'}</textPath>
        </text>
        <path d="M200 14Q201 31 211 32Q201 33 200 48Q199 33 189 32Q199 31 200 14Z" fill="currentColor" />
      </svg>
    </section>
  );
});

HomeSection.displayName = 'HomeSection';
