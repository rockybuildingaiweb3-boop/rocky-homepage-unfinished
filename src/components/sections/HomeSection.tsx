import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import './garden.css';
import { SIGNATURE_STROKE_DEFS } from '../ceremony/signatureGeometry';
import { CelestialDial } from '../ceremony/CelestialDial';
import { NebulaBackground } from './NebulaBackground';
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
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const bgPictureRef = useRef<HTMLDivElement>(null);
  const motesLayerRef = useRef<HTMLDivElement>(null);
  const foregroundRef = useRef<HTMLDivElement>(null);
  const bottomGradientRef = useRef<HTMLDivElement>(null);
  const titlePlaneRef = useRef<HTMLDivElement>(null);
  const signaturePlaneRef = useRef<HTMLDivElement>(null);
  const studioCtaRef = useRef<HTMLButtonElement>(null);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTransitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { hasCoarsePointer, prefersReducedMotion } = useDeviceCapabilities();

  const [isCtaHovered, setIsCtaHovered] = useState<boolean>(false);
  const [isCtaPressed, setIsCtaPressed] = useState<boolean>(false);
  const [isTransitioningToStudio, setIsTransitioningToStudio] = useState<boolean>(false);
  const [isHeroInView, setIsHeroInView] = useState<boolean>(true);

  // Independent, zero-React-render Hero scroll parallax & visibility pausing
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || typeof window === 'undefined') return;

    const reduced = prefersReducedMotion || getReducedMotionPreference();
    let isIntersecting = true;
    let rafId: number | null = null;
    let lastAppliedScroll = -1;
    let lastAppliedHeight = -1;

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

      sectionEl.style.backgroundColor = m.sectionBackgroundColor;
      sectionEl.style.setProperty('--garden-light', String(1 - m.dayToNightProgress));
      sectionEl.style.setProperty('--nebula-parallax-y', `${m.nebulaOffsetY}px`);

      if (bgLayerRef.current) {
        bgLayerRef.current.style.transform = `translate3d(0, ${m.bgParallaxY}px, 0)`;
        bgLayerRef.current.style.filter = `saturate(${m.bgSaturate}) brightness(${m.bgBrightness})`;
      }

      if (foregroundRef.current) {
        foregroundRef.current.style.transform = `translate3d(0, ${m.textParallaxY}px, 0) scale(${m.heroScale})`;
        foregroundRef.current.style.opacity = String(m.heroOpacity);
        foregroundRef.current.style.filter = `blur(${m.heroBlurPx}px)`;
      }

      if (bottomGradientRef.current) {
        bottomGradientRef.current.style.opacity = String(m.bottomGradientOpacity);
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

    const observer = new IntersectionObserver(
      ([entry]) => {
        const wasIntersecting = isIntersecting;
        isIntersecting = entry.isIntersecting;
        setIsHeroInView(entry.isIntersecting);
        if (isIntersecting || wasIntersecting) {
          applyHeroParallax(true);
        }
      },
      { threshold: 0, rootMargin: '40px 0px' }
    );
    observer.observe(sectionEl);

    const handleVisibilityChange = () => {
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
  }, [prefersReducedMotion]);

  // Subtle multi-plane pointer parallax & magnetic CTA interaction (fine pointer desktop/laptop only)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || typeof window === 'undefined') return;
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
      resetMagneticStyles();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [hasCoarsePointer, isHeroInView, prefersReducedMotion]);

  // Clean up transition timers on unmount
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
      if (resetTransitionTimerRef.current) clearTimeout(resetTransitionTimerRef.current);
    };
  }, []);

  const navigateToStudioWithCeremony = useCallback(() => {
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    if (resetTransitionTimerRef.current) clearTimeout(resetTransitionTimerRef.current);

    if (prefersReducedMotion || getReducedMotionPreference()) {
      if (onNavigate) {
        onNavigate('studio');
      } else {
        document.getElementById('studio')?.scrollIntoView({ behavior: 'auto' });
      }
      return;
    }

    setIsTransitioningToStudio(true);

    transitionTimerRef.current = setTimeout(() => {
      if (onNavigate) {
        onNavigate('studio');
      } else {
        const studioEl = document.getElementById('studio');
        if (studioEl) {
          const offset10vh = window.innerHeight * 0.1;
          const targetY = Math.max(0, studioEl.offsetTop - offset10vh);
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
      }
    }, 220);

    resetTransitionTimerRef.current = setTimeout(() => {
      setIsTransitioningToStudio(false);
    }, 950);
  }, [onNavigate, prefersReducedMotion]);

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
      ref={sectionRef}
      data-transitioning={isTransitioningToStudio ? 'studio' : 'idle'}
      className={`garden relative w-full overflow-hidden box-border select-none flex items-center justify-center transition-colors duration-500 ${
        !isHeroInView ? 'hero-offscreen-paused' : ''
      }`}
      style={{
        backgroundColor: '#ebe8e1',
      }}
      aria-label="Hero section — Rocky Babcock"
    >
      {/* Distant Layer: Original Watercolor Tulip Garden Artwork + Subtle Pointer Depth */}
      <div
        ref={bgLayerRef}
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-[1] overflow-hidden"
        style={{
          transform: 'translate3d(0, 0px, 0)',
          filter: 'saturate(1) brightness(1)',
          willChange: 'transform, filter',
          transition: 'filter 0.1s ease-out',
        }}
        aria-hidden="true"
      >
        <div
          ref={bgPictureRef}
          className="w-full h-full will-change-transform"
          style={{ transform: 'translate3d(0px, 0px, 0) scale(1.025)' }}
        >
          <picture className="w-full h-full block">
            <source srcSet="/assets/imgs/home-back.webp" type="image/webp" />
            <img
              src="/assets/imgs/home-back.jpg"
              alt="Rocky Babcock watercolor tulip garden"
              width={1920}
              height={1306}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              draggable={false}
              className="garden-art"
            />
          </picture>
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
      <div className="garden-starlight" aria-hidden="true">
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
          <g fill="none" stroke="currentColor" strokeWidth=".85">
            <path d="M-25 42Q720 480 1465 42" />
            <path d="M-25 28Q720 501 1465 28" strokeDasharray="1 6" />
            <path d="M-25 95Q720 478 1465 95" opacity=".45" />
          </g>
        </svg>
        {[.055, .135, .245, .36, .5, .64, .755, .865, .945].map((t, i) => (
          <i key={t} style={{
            left: `${(1490 * t - 25) / 14.4}%`,
            top: `${(42 + 876 * t * (1 - t)) / 3.2}%`,
            animationDelay: `${-i * 1.7}s`,
          }} />
        ))}
      </div>

      {/* Mid-Near Layer: Restraint Botanical Pollen / Dew Motes near blooms (9 organic motes) */}
      <div
        ref={motesLayerRef}
        className="absolute inset-0 pointer-events-none select-none z-[5] overflow-hidden will-change-transform"
        aria-hidden="true"
      >
        {BOTANICAL_MOTES.map((mote) => (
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
        <div className="garden-composition">
          <div className="garden-seal">
            <NebulaBackground nebulaReady={isAwake} />
            <div className="garden-dial"><CelestialDial /></div>
            <div ref={signaturePlaneRef} className="garden-signature">
              <svg viewBox="0 0 1150 360" fill="none" stroke="currentColor" strokeWidth="5"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {SIGNATURE_STROKE_DEFS.map(({ id, pathD }) => <path key={id} d={pathD} />)}
              </svg>
            </div>
          </div>
          <div ref={titlePlaneRef}>
            <h1 className="garden-name" aria-label="Rocky Babcock">
              <span>rocky</span>{' '}<span>babcock</span>
            </h1>
          </div>
          <p className="garden-profession">
            <span>Creative technologist</span> <em>&amp;</em> <span>Frontend developer</span>
          </p>
          <div className="garden-motto">
            <p lang="zh-Hans">写有呼吸的代码，造看得见光的界面。</p>
            <p>Code with breath <span aria-hidden="true">✦</span> Interfaces that see light</p>
          </div>
          <div className="garden-action">
            <button
              ref={studioCtaRef}
              type="button"
              onClick={navigateToStudioWithCeremony}
              onPointerEnter={() => setIsCtaHovered(true)}
              onPointerLeave={() => {
                setIsCtaHovered(false);
                setIsCtaPressed(false);
              }}
              onPointerDown={() => setIsCtaPressed(true)}
              onPointerUp={() => setIsCtaPressed(false)}
              data-cta-hovered={isCtaHovered ? 'true' : 'false'}
              data-cta-pressed={isCtaPressed ? 'true' : 'false'}
              style={{
                transform: isCtaPressed
                  ? 'translate3d(var(--cta-tx, 0px), var(--cta-ty, 0px), 0) scale(0.965)'
                  : isCtaHovered
                  ? 'translate3d(var(--cta-tx, 0px), var(--cta-ty, 0px), 0) scale(1.025)'
                  : 'translate3d(var(--cta-tx, 0px), var(--cta-ty, 0px), 0) scale(1)',
              }}
              className="garden-enter group clickable"
              onPointerCancel={() => setIsCtaPressed(false)}
              aria-label="Enter the Studio"
            >
              {/* Flowing conic border shimmer rim */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full p-[1px] opacity-65 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                  WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude',
                }}
              >
                <span
                  className="hero-cta-border-sweep absolute left-1/2 top-1/2 w-[260px] h-[260px]"
                  style={{
                    background:
                      'conic-gradient(from 0deg, transparent 0deg, rgba(255,255,255,0.85) 38deg, rgba(216,180,254,0.65) 75deg, transparent 130deg, transparent 360deg)',
                  }}
                />
              </span>

              {/* Cursor-tracked radial hover luminance */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300 ${
                  isCtaHovered ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  background:
                    'radial-gradient(110px circle at var(--cta-spot-x, 50%) var(--cta-spot-y, 50%), rgba(243, 232, 255, 0.28), transparent 70%)',
                }}
              />

              {/* Inner label cluster with subtle counter-pull */}
              <span
                className="relative z-10 inline-flex items-center gap-3 pointer-events-none will-change-transform"
                style={{
                  transform:
                    'translate3d(var(--cta-ix, 0px), var(--cta-iy, 0px), 0)',
                }}
              >
                <svg width="16" height="20" viewBox="0 0 16 20" aria-hidden="true">
                  <path fill="#ffe4ac" d="M8 0Q9 9 16 10Q9 11 8 20Q7 11 0 10Q7 9 8 0Z" />
                </svg>
                <span>Enter the studio</span>
                <svg width="30" height="14" viewBox="0 0 30 14" aria-hidden="true">
                  <path d="M1 7h27m-6-6 6 6-6 6" stroke="currentColor" fill="none" />
                </svg>
              </span>
            </button>
          </div>
        </div>
        <div className="garden-controls">
          {onReplay && (
            <button type="button" id="replay-intro" onClick={onReplay} aria-label="Replay intro">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M3 5v6h6M3 11a9 9 0 1 1 2 7" />
              </svg>
              <span>Replay intro</span>
            </button>
          )}
          <button type="button" className="garden-scroll" onClick={handleScrollCueClick} aria-label="Scroll down to explore Studio">
            <span>Scroll to explore</span>
            <svg viewBox="0 0 18 24" width="18" height="24" aria-hidden="true">
              <path d="M9 1v21m-7-7 7 7 7-7" stroke="currentColor" fill="none" />
            </svg>
          </button>
          <button type="button" className="garden-contact" onClick={() => onNavigate?.('contact')} aria-label="Contact Rocky for collaboration">
            <span>Get in touch</span>
            <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" fill="none" aria-hidden="true">
              <path d="M2 14 14 2M3 2h11v11" />
            </svg>
          </button>
        </div>
      </div>

      {/* Bottom Seamless Veil into Deep Cosmos */}
      <div
        ref={bottomGradientRef}
        className="absolute bottom-0 left-0 right-0 h-36 sm:h-48 pointer-events-none z-[4] transition-opacity duration-300"
        style={{
          background:
            'linear-gradient(to bottom, transparent, #030014)',
          opacity: 0.4,
        }}
        aria-hidden="true"
      />
    </section>
  );
});

HomeSection.displayName = 'HomeSection';
