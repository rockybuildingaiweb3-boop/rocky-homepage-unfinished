import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { getReducedMotionPreference } from '../../hooks/useDeviceCapabilities';
import { computePageScrollProgress } from './navbarLogic';
import {
  BACK_TO_TOP_RING_RADIUS,
  computeBackToTopRingMetrics,
  easeInOutQuart,
} from './footerSignatureLogic';

export interface BackToTopButtonProps {
  className?: string;
  label?: string;
}

const SVG_SIZE = 56;
const SVG_CENTER = SVG_SIZE / 2;
const RETURN_SCROLL_DURATION_MS = 820;

function focusHome() {
  document.getElementById('home')?.focus({ preventScroll: true });
}

export const BackToTopButton: React.FC<BackToTopButtonProps> = memo(({ className = '', label }) => {
  const [isReturning, setIsReturning] = useState(false);

  const ringGroupRef = useRef<SVGGElement>(null);
  const progressCircleRef = useRef<SVGCircleElement>(null);
  const trackCircleRef = useRef<SVGCircleElement>(null);
  const isReturningRef = useRef(false);
  const isMountedRef = useRef(true);
  const scrollAnimRafRef = useRef<number | null>(null);
  const scrollSyncRafRef = useRef<number | null>(null);
  const abortListenersCleanupRef = useRef<(() => void) | null>(null);

  const detachAbortListeners = useCallback(() => {
    if (abortListenersCleanupRef.current) {
      abortListenersCleanupRef.current();
      abortListenersCleanupRef.current = null;
    }
  }, []);

  const paintRing = useCallback((progress: number, returning: boolean) => {
    const metrics = computeBackToTopRingMetrics({
      progress,
      isReturning: returning,
      radius: BACK_TO_TOP_RING_RADIUS,
    });

    if (progressCircleRef.current) {
      progressCircleRef.current.style.strokeDasharray = `${metrics.circumference}`;
      progressCircleRef.current.style.strokeDashoffset = `${metrics.dashOffset}`;
      progressCircleRef.current.style.opacity = `${metrics.ringOpacity}`;
    }

    if (trackCircleRef.current) {
      trackCircleRef.current.style.opacity = returning ? '0.26' : '0.16';
    }

    if (ringGroupRef.current) {
      ringGroupRef.current.style.transform = `scale(${metrics.ringScale})`;
    }
  }, []);

  const readCurrentProgress = useCallback(() => {
    if (typeof window === 'undefined') return 0;
    return computePageScrollProgress({
      scrollY: window.scrollY || document.documentElement.scrollTop || 0,
      scrollHeight: document.documentElement.scrollHeight,
      viewportHeight: window.innerHeight || 900,
    });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    isMountedRef.current = true;

    const syncFromScroll = () => {
      scrollSyncRafRef.current = null;
      paintRing(readCurrentProgress(), isReturningRef.current);
    };

    const scheduleSync = () => {
      if (scrollSyncRafRef.current !== null) return;
      scrollSyncRafRef.current = requestAnimationFrame(syncFromScroll);
    };

    paintRing(readCurrentProgress(), false);
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      isMountedRef.current = false;
      detachAbortListeners();
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      if (scrollSyncRafRef.current !== null) {
        cancelAnimationFrame(scrollSyncRafRef.current);
        scrollSyncRafRef.current = null;
      }
      if (scrollAnimRafRef.current !== null) {
        cancelAnimationFrame(scrollAnimRafRef.current);
        scrollAnimRafRef.current = null;
      }
    };
  }, [detachAbortListeners, paintRing, readCurrentProgress]);

  const cancelReturnAnimation = useCallback(() => {
    detachAbortListeners();
    if (scrollAnimRafRef.current !== null) {
      cancelAnimationFrame(scrollAnimRafRef.current);
      scrollAnimRafRef.current = null;
    }
    if (isReturningRef.current) {
      isReturningRef.current = false;
      if (isMountedRef.current) {
        setIsReturning(false);
      }
      paintRing(readCurrentProgress(), false);
    }
  }, [detachAbortListeners, paintRing, readCurrentProgress]);

  const handleBackToTopClick = useCallback(() => {
    if (typeof window === 'undefined') return;

    const startY = window.scrollY || document.documentElement.scrollTop || 0;
    const prefersReducedMotion = getReducedMotionPreference();

    if (prefersReducedMotion || startY <= 2) {
      cancelReturnAnimation();
      window.scrollTo({ top: 0, behavior: 'instant' });
      paintRing(0, false);
      focusHome();
      return;
    }

    detachAbortListeners();
    if (scrollAnimRafRef.current !== null) {
      cancelAnimationFrame(scrollAnimRafRef.current);
      scrollAnimRafRef.current = null;
    }

    isReturningRef.current = true;
    setIsReturning(true);
    const startTime = performance.now();
    const initialProgress = Math.max(0.15, readCurrentProgress());

    const abortOnUserInput = () => {
      cancelReturnAnimation();
    };
    window.addEventListener('keydown', abortOnUserInput);
    window.addEventListener('pointerdown', abortOnUserInput);
    window.addEventListener('wheel', abortOnUserInput, { passive: true });
    window.addEventListener('touchstart', abortOnUserInput, { passive: true });
    abortListenersCleanupRef.current = () => {
      window.removeEventListener('keydown', abortOnUserInput);
      window.removeEventListener('pointerdown', abortOnUserInput);
      window.removeEventListener('wheel', abortOnUserInput);
      window.removeEventListener('touchstart', abortOnUserInput);
    };

    const animateReturn = (now: number) => {
      if (!isMountedRef.current) {
        scrollAnimRafRef.current = null;
        detachAbortListeners();
        return;
      }

      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / RETURN_SCROLL_DURATION_MS);
      const eased = easeInOutQuart(t);

      // Scroll smoothly back to Hero (explicit 'instant' overrides CSS scroll-behavior: smooth on each RAF step)
      const nextY = Math.round(startY * (1 - eased));
      window.scrollTo({ top: nextY, behavior: 'instant' });

      // Reverse collapse of outer progress ring synced tightly with return progression
      const liveRatio = Math.max(0, initialProgress * (1 - eased));
      paintRing(liveRatio, t < 1);

      if (t < 1) {
        scrollAnimRafRef.current = requestAnimationFrame(animateReturn);
      } else {
        scrollAnimRafRef.current = null;
        detachAbortListeners();
        isReturningRef.current = false;
        setIsReturning(false);
        paintRing(0, false);
        focusHome();
      }
    };

    scrollAnimRafRef.current = requestAnimationFrame(animateReturn);
  }, [cancelReturnAnimation, detachAbortListeners, paintRing, readCurrentProgress]);

  const circumference = 2 * Math.PI * BACK_TO_TOP_RING_RADIUS;

  return (
    <button
      type="button"
      onClick={handleBackToTopClick}
      data-testid="footer-back-to-top"
      data-returning={isReturning ? 'true' : 'false'}
      aria-label={label || "Back to top — return smoothly to Hero"}
      title={label || "Back to Top"}
      className={`top-control clickable ${className}`}
    >
      {label && <span>{label}</span>}
      <svg className="top-compass" viewBox="0 0 56 56" width={SVG_SIZE} height={SVG_SIZE} aria-hidden="true" fill="none">
        <defs>
          <linearGradient id="back-to-top-ring-grad" x2=".82" y2="1">
            <stop stopColor="#fff5cf" />
            <stop offset=".4" stopColor="#ac7d4c" />
            <stop offset=".8" stopColor="#ffd598" />
            <stop offset="1" stopColor="#fff5cf" />
          </linearGradient>
        </defs>
        <g transform="rotate(-90 28 28)">
          <g ref={ringGroupRef} style={{ transformOrigin: `${SVG_CENTER}px ${SVG_CENTER}px` }}>
            <circle ref={trackCircleRef} cx={SVG_CENTER} cy={SVG_CENTER} r={BACK_TO_TOP_RING_RADIUS} stroke="currentColor" />
            <circle ref={progressCircleRef} data-testid="back-to-top-ring-stroke"
              cx={SVG_CENTER} cy={SVG_CENTER} r={BACK_TO_TOP_RING_RADIUS}
              stroke="url(#back-to-top-ring-grad)" strokeWidth="1.2" strokeLinecap="round"
              strokeDasharray={circumference} strokeDashoffset={circumference} />
          </g>
        </g>
        <circle cx="28" cy="28" r="20" stroke="currentColor" opacity=".72"
          strokeDasharray=".22 .78" pathLength="60" strokeWidth="2.8" />
        <path fill="currentColor" d="M28 0Q28 4 32 4Q28 4 28 8Q28 4 24 4Q28 4 28 0M28 48L30 52L28 56L26 52Z" />
        <path className="compass-needle" d="M28 39V17M21 25L28 17L35 25" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    </button>
  );
});

BackToTopButton.displayName = 'BackToTopButton';

export default BackToTopButton;
