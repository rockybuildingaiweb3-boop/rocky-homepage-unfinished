import React, { Component, useState, useRef, useEffect, Suspense } from 'react';
import { isWebGLAvailable } from '../../utils';
import { getDeviceCapabilitiesSnapshot } from '../../hooks/useDeviceCapabilities';
import {
  type ParticleRenderMode,
  STARFIELD_LAYER_SPECS,
  TOTAL_STARFIELD_COUNT,
  TOTAL_PERIPHERAL_STARFIELD_COUNT,
  SKILLS_CULL_MIX_THRESHOLD,
  type SkillsRegionMetrics,
  computeSkillsRegionFromRect,
  computeStarVisibilityFactor,
  generateScreenSpaceStarLayerData,
  evaluateStellarTrails,
} from '../../features/starfield/starfieldEngine';

// Existing imports remain valid. Only a WebGL-capable view requests the GPU code.
export * from '../../features/starfield/starfieldEngine';
const WebGLField = React.lazy(() => import('./WebGLField'));
export const StarBackground = React.lazy(() =>
  import('./WebGLField').then(module => ({ default: module.StarBackground }))
);

export interface ParticleBackgroundProps {
  className?: string;
  curtain?: boolean;
}

export interface MutableSkillsTrackingState {
  centerU: number;
  centerV: number;
  radiusU: number;
  radiusV: number;
  targetMix: number;
  currentMix: number;
  mode: ParticleRenderMode;
  activeStars: number;
  prefersReducedMotion: boolean;
  isLowPerfDevice: boolean;
}

interface SkillsTrackerHandle {
  stateRef: React.MutableRefObject<MutableSkillsTrackingState>;
  prefersReducedMotion: boolean;
  isPageVisible: boolean;
  subscribeStaticRedraw: (cb: () => void) => () => void;
}

/**
 * Shared Skills Atmospheric Region Tracker
 * Combines IntersectionObserver, ResizeObserver, passive scroll listening, and
 * rAF-throttled layout measurement so DOM geometry is never read per animation frame.
 * Also tracks page visibility and reduced-motion state so callers can halt RAF/WebGL cleanly.
 */
function useSkillsAtmosphereTracker(
  containerRef: React.RefObject<HTMLDivElement | null>
): SkillsTrackerHandle {
  const initialReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const initialPageVisible =
    typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true;

  const initialLowPerf =
    typeof navigator !== 'undefined' &&
    ((typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 2) ||
      (typeof (navigator as unknown as { deviceMemory?: number }).deviceMemory ===
        'number' &&
        ((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8) <= 2));

  const [prefersReducedMotion, setPrefersReducedMotion] =
    useState<boolean>(initialReducedMotion);
  const [isPageVisible, setIsPageVisible] = useState<boolean>(initialPageVisible);
  const staticRedrawListenersRef = useRef<Set<() => void>>(new Set());

  const stateRef = useRef<MutableSkillsTrackingState>({
    centerU: 0.5,
    centerV: 0.5,
    radiusU: 0.36,
    radiusV: 0.36,
    targetMix: 0,
    currentMix: 0,
    mode: 'normal',
    activeStars: TOTAL_STARFIELD_COUNT,
    prefersReducedMotion: initialReducedMotion,
    isLowPerfDevice: initialLowPerf,
  });

  const subscribeStaticRedraw = React.useCallback((cb: () => void) => {
    staticRedrawListenersRef.current.add(cb);
    return () => {
      staticRedrawListenersRef.current.delete(cb);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const notifyStaticRedraw = () => {
      if (document.visibilityState === 'hidden') return;
      staticRedrawListenersRef.current.forEach((cb) => cb());
    };

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    stateRef.current.prefersReducedMotion = mq.matches;
    setPrefersReducedMotion(mq.matches);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      stateRef.current.prefersReducedMotion = e.matches;
      setPrefersReducedMotion(e.matches);
      if (e.matches) {
        stateRef.current.currentMix = stateRef.current.targetMix;
        notifyStaticRedraw();
      }
    };
    mq.addEventListener('change', handleMotionChange);

    const handleVisibilityChange = () => {
      const visible = document.visibilityState !== 'hidden';
      setIsPageVisible(visible);
      if (visible && stateRef.current.prefersReducedMotion) {
        notifyStaticRedraw();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let skillsEl: HTMLElement | null = null;
    let isIntersecting = false;
    let measureRafId: number | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let mutationObserver: MutationObserver | null = null;

    const syncDomDiagnostics = () => {
      const host = containerRef.current;
      if (!host) return;
      const st = stateRef.current;
      if (host.dataset.particleMode !== st.mode) {
        host.dataset.particleMode = st.mode;
      }
      const nextCountStr = String(st.activeStars);
      if (host.dataset.activeStars !== nextCountStr) {
        host.dataset.activeStars = nextCountStr;
      }
    };

    let directArrival = window.location.hash === '#skills';
    const measureSkillsBounds = () => {
      measureRafId = null;
      if (!skillsEl) {
        stateRef.current.targetMix = 0;
        return;
      }

      const rect = skillsEl.getBoundingClientRect();
      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;
      const computed = computeSkillsRegionFromRect(rect, vw, vh);

      stateRef.current.centerU = computed.centerU;
      stateRef.current.centerV = computed.centerV;
      stateRef.current.radiusU = computed.radiusU;
      stateRef.current.radiusV = computed.radiusV;
      stateRef.current.targetMix = computed.targetMix;

      // An instant jump from Skills to the garden may put the renderer to
      // sleep before its next frame. Commit the new mask before it rests.
      const atTop = window.scrollY <= 0 && stateRef.current.mode === 'skills' && computed.targetMix === 0;
      if (directArrival || stateRef.current.prefersReducedMotion || atTop) {
        directArrival = false;
        stateRef.current.currentMix = computed.targetMix;
        const isSkillsMode = computed.targetMix >= SKILLS_CULL_MIX_THRESHOLD;
        stateRef.current.mode = isSkillsMode ? 'skills' : 'normal';
        stateRef.current.activeStars = isSkillsMode
          ? TOTAL_PERIPHERAL_STARFIELD_COUNT
          : TOTAL_STARFIELD_COUNT;
        syncDomDiagnostics();
        notifyStaticRedraw();
      }
    };

    const scheduleMeasure = () => {
      if (measureRafId !== null) return;
      measureRafId = window.requestAnimationFrame(measureSkillsBounds);
    };

    const attachToSkillsElement = (el: HTMLElement) => {
      if (skillsEl === el) return;
      skillsEl = el;

      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();

      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isIntersecting = entry.isIntersecting;
          if (!isIntersecting) {
            stateRef.current.targetMix = 0;
          }
          scheduleMeasure();
        },
        { threshold: [0, 0.05, 0.15, 0.25, 0.4, 0.6, 0.8, 1.0] }
      );
      intersectionObserver.observe(el);

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          scheduleMeasure();
        });
        resizeObserver.observe(el);
      }

      scheduleMeasure();
    };

    const findSkillsElement = (): HTMLElement | null => {
      return (
        document.querySelector<HTMLElement>('[data-skills-atmosphere="true"]') ||
        document.getElementById('skills')
      );
    };

    const initialEl = findSkillsElement();
    if (initialEl) {
      attachToSkillsElement(initialEl);
    } else if (typeof MutationObserver !== 'undefined') {
      mutationObserver = new MutationObserver(() => {
        const found = findSkillsElement();
        if (found) {
          attachToSkillsElement(found);
          mutationObserver?.disconnect();
          mutationObserver = null;
        }
      });
      mutationObserver.observe(document.body, { childList: true, subtree: true });
    }

    const handleScroll = () => {
      if (!skillsEl) {
        const found = findSkillsElement();
        if (found) attachToSkillsElement(found);
      }
      scheduleMeasure();
    };

    const handleResize = () => {
      scheduleMeasure();
      if (stateRef.current.prefersReducedMotion) {
        notifyStaticRedraw();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    syncDomDiagnostics();

    return () => {
      mq.removeEventListener('change', handleMotionChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      if (measureRafId !== null) window.cancelAnimationFrame(measureRafId);
    };
  }, [containerRef]);

  return {
    stateRef,
    prefersReducedMotion,
    isPageVisible,
    subscribeStaticRedraw,
  };
}

export interface StarBackgroundProps {
  covered?: boolean;
  skillsTrackerRef: React.MutableRefObject<MutableSkillsTrackingState>;
  hostContainerRef: React.RefObject<HTMLDivElement | null>;
  subscribeStaticRedraw: (cb: () => void) => () => void;
  prefersReducedMotion: boolean;
  isPageVisible: boolean;
}

/**
 * Fallback 2D Canvas Starfield (Full Dual-Mode Parity with WebGL)
 * - Normal Mode: iterates all 5,500 stars
 * - Skills Mode: iterates ONLY the precomputed 800-star outer-perimeter subset
 *   using the exact same `computeStarVisibilityFactor` mask and motion rules.
 * - True static rendering when `prefersReducedMotion` is active, pauses when hidden,
 *   and scales canvas backing store cleanly with capped devicePixelRatio.
 */
const StarBackground2D: React.FC<StarBackgroundProps> = ({
  skillsTrackerRef,
  hostContainerRef,
  subscribeStaticRedraw,
  prefersReducedMotion,
  isPageVisible,
  covered = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wake = useRef<((covered: boolean) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number | null = null;
    let width = window.innerWidth || 1440;
    let height = window.innerHeight || 900;

    const getCappedDpr = () => {
      const rawDpr = window.devicePixelRatio || 1;
      const cap = skillsTrackerRef.current.isLowPerfDevice ? 1 : 2;
      return Math.min(rawDpr, cap);
    };

    const syncCanvasSize = () => {
      width = window.innerWidth || 1440;
      height = window.innerHeight || 900;
      const dpr = getCappedDpr();
      const targetW = Math.max(1, Math.round(width * dpr));
      const targetH = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();

    const layerDataList = STARFIELD_LAYER_SPECS.map((spec) =>
      generateScreenSpaceStarLayerData(spec)
    );
    const layerPaletteCss = layerDataList.map((d) =>
      d.spec.paletteRgb.map((rgb) => `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`)
    );

    let elapsedSec = 0;
    let lastTime = performance.now();

    const drawFrame = (time: number, isStatic: boolean) => {
      const rawDelta = Math.max(0.001, (time - lastTime) / 1000);
      const delta = Math.min(rawDelta, 0.25);
      lastTime = time;

      const tracker = skillsTrackerRef.current;
      if (isStatic || tracker.prefersReducedMotion) {
        tracker.currentMix = tracker.targetMix;
      } else {
        elapsedSec += Math.min(rawDelta, 0.1);
        const damp = 1 - Math.exp(-10.0 * delta);
        tracker.currentMix += (tracker.targetMix - tracker.currentMix) * damp;
        if (Math.abs(tracker.targetMix - tracker.currentMix) < 0.002) {
          tracker.currentMix = tracker.targetMix;
        }
      }

      const isSkillsMode = tracker.currentMix >= SKILLS_CULL_MIX_THRESHOLD;
      const nextMode: ParticleRenderMode = isSkillsMode ? 'skills' : 'normal';
      const nextActiveCount = isSkillsMode
        ? TOTAL_PERIPHERAL_STARFIELD_COUNT
        : TOTAL_STARFIELD_COUNT;

      if (tracker.mode !== nextMode || tracker.activeStars !== nextActiveCount) {
        tracker.mode = nextMode;
        tracker.activeStars = nextActiveCount;
        if (hostContainerRef.current) {
          hostContainerRef.current.dataset.particleMode = nextMode;
          hostContainerRef.current.dataset.activeStars = String(nextActiveCount);
        }
      }

      const region: SkillsRegionMetrics = {
        centerU: tracker.centerU,
        centerV: tracker.centerV,
        radiusU: tracker.radiusU,
        radiusV: tracker.radiusV,
        mix: tracker.currentMix,
      };
      const evalTime = isStatic || tracker.prefersReducedMotion ? 0 : elapsedSec;

      ctx.clearRect(0, 0, width, height);

      // 1. Render active subset: 5,500 stars in Normal mode, 800 peripheral stars in Skills mode
      for (let l = 0; l < layerDataList.length; l++) {
        const data = layerDataList[l];
        const spec = data.spec;
        const paletteCss = layerPaletteCss[l];
        const activeLimit = isSkillsMode ? data.peripheralCount : data.count;

        for (let i = 0; i < activeLimit; i++) {
          const u0 = data.uv0[i * 2];
          const v0 = data.uv0[i * 2 + 1];
          const vu = data.velocity[i * 2];
          const vv = data.velocity[i * 2 + 1];
          const phase = data.twinklePhase[i];

          const swayU = Math.sin(evalTime * 0.42 + phase) * spec.swayAmp;
          const swayV = Math.cos(evalTime * 0.36 + phase * 1.3) * spec.swayAmp;

          const u = ((((u0 + vu * evalTime + swayU) % 1) + 1) % 1);
          const v = ((((v0 + vv * evalTime + swayV) % 1) + 1) % 1);

          const skillsVisibility = computeStarVisibilityFactor(
            u,
            v,
            data.isPeripheral[i] > 0.5,
            region
          );
          if (skillsVisibility <= 0.01) continue;

          const px = u * width;
          const py = v * height;

          const twinkle =
            !isStatic && !tracker.prefersReducedMotion && i % 3 === 0
              ? Math.sin(evalTime * data.twinkleFreq[i] + phase) * spec.twinkleAmp
              : 0;
          const alpha = Math.max(
            0,
            Math.min(0.96, (data.baseOpacity[i] + twinkle) * skillsVisibility)
          );
          if (alpha <= 0.01) continue;

          ctx.globalAlpha = alpha;
          ctx.fillStyle = paletteCss[data.paletteIndex[i]];

          const drawSize = data.sizePx[i] * 0.78;
          // Keep pinpoints cheap. Round the near stars and center both
          // diffraction spikes on the light source in the 2D fallback.
          if (drawSize < 2) {
            ctx.fillRect(px, py, drawSize, drawSize);
            continue;
          }
          ctx.beginPath();
          ctx.arc(px, py, drawSize * .43, 0, Math.PI * 2);
          ctx.fill();
          if (spec.isGlintLayer > 0.5) {
            const arm = drawSize * 2.2;
            ctx.globalAlpha = alpha * .72;
            ctx.fillRect(px - arm * .5, py - .35, arm, .7);
            ctx.fillRect(px - .35, py - arm * .5, .7, arm);
          }
        }
      }
      ctx.globalAlpha = 1;

      // 2. Render delicate stellar motion trails (disabled when reduced motion is active)
      if (!isStatic && !tracker.prefersReducedMotion) {
        const activeTrails = evaluateStellarTrails(evalTime, width, height, region);
        for (let tIdx = 0; tIdx < activeTrails.length; tIdx++) {
          const tr = activeTrails[tIdx];
          const x0 = tr.tailU * width;
          const y0 = tr.tailV * height;
          const x1 = tr.headU * width;
          const y1 = tr.headV * height;

          const grad = ctx.createLinearGradient(x0, y0, x1, y1);
          const [r, g, b] = tr.colorRgb;
          grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, ${tr.opacity.toFixed(3)})`);

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }
    };

    const stopLoop = () => {
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const renderLoop = (time: number) => {
      animId = null;
      if (!isPageVisible || prefersReducedMotion || skillsTrackerRef.current.prefersReducedMotion) {
        return;
      }
      drawFrame(time, false);
      animId = requestAnimationFrame(renderLoop);
    };

    const handleResize = () => {
      syncCanvasSize();
      if (isPageVisible && (prefersReducedMotion || skillsTrackerRef.current.prefersReducedMotion)) {
        drawFrame(performance.now(), true);
      }
    };

    window.addEventListener('resize', handleResize);
    const unsubscribeRedraw = subscribeStaticRedraw(() => {
      if (isPageVisible && (prefersReducedMotion || skillsTrackerRef.current.prefersReducedMotion)) {
        drawFrame(performance.now(), true);
      }
    });

    // Keep the same buffer, seeded positions and elapsed time across the
    // garden boundary. The opaque sheet only needs a single stationary frame.
    wake.current = obscured => {
      stopLoop();
      if (!isPageVisible) return;
      if (obscured || prefersReducedMotion || skillsTrackerRef.current.prefersReducedMotion) {
        drawFrame(performance.now(), true);
      } else {
        lastTime = performance.now();
        animId = requestAnimationFrame(renderLoop);
      }
    };

    return () => {
      wake.current = null;
      stopLoop();
      unsubscribeRedraw();
      window.removeEventListener('resize', handleResize);
    };
  }, [skillsTrackerRef, hostContainerRef, subscribeStaticRedraw, prefersReducedMotion, isPageVisible]);

  useEffect(() => {
    wake.current?.(covered);
  }, [covered, prefersReducedMotion, isPageVisible, skillsTrackerRef, hostContainerRef, subscribeStaticRedraw]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block pointer-events-none"
      style={{ pointerEvents: 'none' }}
    />
  );
};

interface WebGLErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
  onFallback?: () => void;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  override state: WebGLErrorBoundaryState = { hasError: false };

  constructor(props: WebGLErrorBoundaryProps) {
    super(props);
  }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: unknown) {
    console.warn('WebGL not available or disabled, using 2D canvas fallback:', error);
    this.props.onFallback?.();
  }

  override render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// Pause only behind the opaque opening and the top of the garden. A short
// landscape viewport may already show the night sky below the painting.
function useGardenCover(curtain: boolean) {
  const [covered, setCovered] = useState(() => typeof window !== 'undefined' && window.scrollY <= 0);
  useEffect(() => {
    if (curtain) return;
    const home = document.getElementById('home');
    if (!home) { setCovered(false); return; }
    let fills = false;
    let previous: boolean | undefined;
    let deadline = 0;
    const sync = () => {
      window.clearTimeout(deadline);
      deadline = 0;
      const next = fills && window.scrollY <= 0;
      if (next !== previous) setCovered(next);
      previous = next;
    };
    // Only on the first departure from the opaque garden, hold the existing
    // star frame through the touch scroll. Never postpone a deep link, a
    // second chapter or the end of a gesture, even without scrollend.
    const scroll = () => {
      if (previous && fills && window.scrollY > 0 && window.scrollY < window.innerHeight * 1.5 &&
        getDeviceCapabilitiesSnapshot().hasCoarsePointer) {
        if (!deadline) deadline = window.setTimeout(sync, 560);
      } else if (previous !== (fills && window.scrollY <= 0) || deadline) sync();
    };
    const measure = () => {
      fills = home.offsetHeight >= window.innerHeight - 1;
      sync();
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(home);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('scrollend', sync);
    return () => {
      resize.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('scrollend', sync);
      window.clearTimeout(deadline);
    };
  }, [curtain]);
  return curtain || covered;
}

function useModalCover() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let current: HTMLDialogElement | null = null;
    const sync = () => {
      const next = document.querySelector<HTMLDialogElement>('dialog[open]');
      if (current === next) return;
      current?.removeEventListener('close', sync);
      current = next;
      current?.addEventListener('close', sync);
      setOpen(Boolean(next));
    };
    const detect = (event: Event) => {
      if (event.target instanceof HTMLDialogElement ||
          (!current && event.target instanceof Element && event.target.closest('dialog'))) sync();
    };
    sync();
    document.addEventListener('toggle', detect, true);
    document.addEventListener('focusin', detect, true);
    return () => {
      current?.removeEventListener('close', sync);
      document.removeEventListener('toggle', detect, true);
      document.removeEventListener('focusin', detect, true);
    };
  }, []);
  return open;
}

export const ParticleBackground: React.FC<ParticleBackgroundProps> = ({ curtain = false }) => {
  const modal = useModalCover();
  const covered = useGardenCover(curtain) || modal;
  const [canUseWebGL, setCanUseWebGL] = useState<boolean>(() => isWebGLAvailable());
  const hostContainerRef = useRef<HTMLDivElement | null>(null);
  const {
    stateRef: skillsTrackerRef,
    prefersReducedMotion,
    isPageVisible,
    subscribeStaticRedraw,
  } = useSkillsAtmosphereTracker(hostContainerRef);

  useEffect(() => {
    setCanUseWebGL(isWebGLAvailable());
  }, []);

  const props = { skillsTrackerRef, hostContainerRef, subscribeStaticRedraw, prefersReducedMotion, isPageVisible, covered };
  const fallback = <StarBackground2D {...props} />;
  const shouldAnimate = isPageVisible && !prefersReducedMotion && !covered;

  return (
    <div
      ref={hostContainerRef}
      className="particle-background fixed inset-0 w-full h-full z-0 pointer-events-none select-none overflow-hidden"
      style={{ pointerEvents: 'none' }}
      data-particle-mode="normal"
      data-active-stars={String(TOTAL_STARFIELD_COUNT)}
      data-total-budget={String(TOTAL_STARFIELD_COUNT)}
      data-peripheral-budget={String(TOTAL_PERIPHERAL_STARFIELD_COUNT)}
      data-renderer={canUseWebGL ? 'webgl' : '2d'}
      data-motion-paused={shouldAnimate ? 'false' : 'true'}
      aria-hidden="true"
    >
      {canUseWebGL ? (
        <WebGLErrorBoundary onFallback={() => setCanUseWebGL(false)} fallback={fallback}>
          <Suspense fallback={fallback}>
            <WebGLField {...props} />
          </Suspense>
        </WebGLErrorBoundary>
      ) : fallback}
    </div>
  );
};

export default ParticleBackground;
