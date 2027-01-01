import { flushSync } from 'react-dom';
import type { ReadingPlace } from '../../features/scroll/readingPlace';
import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import React, { memo, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { STUDIO_PROJECTS } from '../../data/studioProjects';
import { studioStories, studioThumbnail } from '../../data/studioStories';
import { LETTER_JOURNAL_ID } from '../../data/site/gardenLetter';
import {
  useDeviceCapabilities,
  probeGpuCapabilities,
} from '../../hooks/useDeviceCapabilities';
import type { StudioRenderer } from './StudioRenderer';
import { WorkLink } from './WorkLink';
import { linkedWork } from '../../features/scroll/workLink';
import { StudioIndex } from './StudioIndex';
import { StudioArrows } from './StudioArrows';
import { PlateFrame, ProjectTitle, StudioProof } from './StudioPlate';
import './studio.css';
import './engraving.css';
import { StudioItem } from './StudioItem';
import { StudioDetails } from './StudioDetails';
import {
  galleryExposure,
  galleryRelease,
  galleryStep,
  galleryGlide,
  releaseSlope,
  galleryIndex,
  nextPrint,
  galleryPose,
  galleryTarget,
  advanceStudioTrack,
  resolveStudioKeyboardAction,
  resolveStudioTouchAxis,
  resolveStudioWheelIntent,
  shouldStudioLoopContinue,
  type TouchAxisLock,
} from './studioLoopLogic';
import type { StudioProject } from '../../types';
import type { ProjectVisit } from '../../features/skills/projectStack';

export interface StudioHandle {
  prime: () => void;
  prepare: () => string | undefined;
  openJournal: (language: 'en' | 'zh-CN') => void;
  openWork: (id: string, language: 'en' | 'zh-CN') => void;
}

interface StudioSectionProps {
  ref?: React.Ref<StudioHandle>;
  onExplore?: (visit: ProjectVisit) => void;
  projects?: StudioProject[];
  onRead?: (title: string) => void;
}

export const StudioSection: React.FC<StudioSectionProps> = memo(({
  ref,
  projects = STUDIO_PROJECTS,
  onRead,
  onExplore,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<HTMLDivElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const imageRefs = useRef<(HTMLImageElement | null)[]>([]);
  // Stable refs let the unlit plates keep their memoized DOM when a
  // neighbour settles. A new collection still gets a new set of slots.
  const slots = React.useMemo(() => projects.map((_, index) => ({
    ref: (el: HTMLLIElement | null) => { itemRefs.current[index] = el; },
    imageRef: (el: HTMLImageElement | null) => { imageRefs.current[index] = el; },
  })), [projects]);

  // Reading positions only live as long as this page. Never store browsing
  // history in storage or send it with a link.
  const [settings, setSettings] = useState({ parallel: false, airy: false });
  const readingPositions = useRef(new Map<string, ReadingPlace>());
  const [currentActive, setCurrentActive] = useState<number>(-1);
  const [bookmark, setBookmark] = useState<{ skillId: string; scrollTop: number }>();
  const [language, setLanguage] = useReadingLanguage();
  const originRef = useRef(0);
  const skillOrigin = useRef<{ top: number; trigger: Element | null } | null>(null);
  const currentActiveRef = useRef<number>(-1);
  currentActiveRef.current = currentActive;

  const [isHolding, setIsHolding] = useState<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);

  const [proofReady, primeProof] = useState(false);
  const [nearby, setNearby] = useState(false);
  const { prefersReducedMotion: isReducedMotion, hasCoarsePointer } = useDeviceCapabilities();
  const [page, setPage] = useState(0);
  const pageCount = projects.length;
  const pageRef = useRef(0);
  const [settled, setSettled] = useState<ReadonlySet<string>>(() => new Set());
  const [intent, setIntent] = useState<number>();
  const pull = useRef<number | undefined>(undefined);
  const markSettled = useCallback((id: string) => {
    setSettled(prev => prev.has(id) ? prev : new Set(prev).add(id));
  }, []);
  const pitchRef = useRef(1);

  // Visibility & transition gating for on-demand RAF/WebGL rendering
  const isInViewportRef = useRef<boolean>(false);
  const isPageVisibleRef = useRef<boolean>(
    typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true
  );
  const transitionUntilRef = useRef<number>(0);
  const wheelTimer = useRef<number | undefined>(undefined);
  const lampRefs = useRef<(HTMLDivElement | null)[]>([]);
  const glideRef = useRef<{ from: number; start: number; duration: number; slope: number } | null>(null);

  // Slider motion & animation state
  const sliderState = useRef({
    initialMouseX: 0,
    currentMouseX: 0,
    initialPosition: 0,
    targetPosition: 0,
    currentPosition: 0,
    speed: 0,
    dragStartPage: 0,
    sampleTime: 0,
    velocity: 0,
    isInteracting: false,
    rafId: 0,
  });

  // The first interaction can interrupt the entrance glide.
  const introState = useRef({
    hasStarted: false,
    isIntroPlaying: false,
    startTime: 0,
    duration: 1150,
    initialOffset: 0,
    isComplete: false,
  });

  const rendererRef = useRef<StudioRenderer | null>(null);
  const wakeLoopRef = useRef<() => void>(() => {});
  const touchGestureRef = useRef<{
    startX: number;
    startY: number;
    startTime: number;
    lockedAxis: TouchAxisLock;
  }>({
    startX: 0,
    startY: 0,
    startTime: 0,
    lockedAxis: 'none',
  });

  const updatePage = useCallback((next: number) => {
    if (pageRef.current === next) return;
    const step = galleryIndex(next - pageRef.current, pageCount);
    if (captionRef.current) captionRef.current.dataset.turn = step > pageCount / 2 ? 'back' : 'forward';
    pageRef.current = next;
    setPage(next);
    setIntent(target => target === next ? undefined : target);
  }, [pageCount]);

  // The list is one bay wide. Its children are positioned about that axis.
  const updateTrackBoundsCache = useCallback(() => {
    const pitch = listRef.current?.offsetWidth;
    if (!pitch || pitch === pitchRef.current) return;
    const state = sliderState.current;
    const ratio = pitch / pitchRef.current;
    state.currentPosition *= ratio;
    state.targetPosition *= ratio;
    state.initialPosition *= ratio;
    introState.current.initialOffset *= ratio;
    if (glideRef.current) glideRef.current.from *= ratio;
    pitchRef.current = pitch;
  }, []);

  const paint = useCallback((position: number, speed = 0, inFrame = false) => {
    const pitch = pitchRef.current;
    const exposure = galleryExposure(position, pitch, pageCount);
    // Commit the caption, accessible selection and click target in the same
    // frame as the hand-off. No React updates between crossings.
    if (exposure.index !== pageRef.current) {
      // A mouse drag can leave focus inside the outgoing, now hidden button.
      // Hand it to the carousel so Enter follows the visible work. Tab into a
      // different cover already has a new focus target and must keep it.
      if (itemRefs.current[pageRef.current]?.contains(document.activeElement)) {
        containerRef.current?.focus({ preventScroll: true });
      }
      if (inFrame) flushSync(() => updatePage(exposure.index));
      else updatePage(exposure.index);
    }
    const poses = projects.map((_, index) => {
      const pose = galleryPose(index, position, pitch, pageCount);
      const item = itemRefs.current[index];
      // Hidden prints share the same endpoint until they enter again.
      // Still pass all poses to WebGL, including the two crossing the seam.
      if (!pose.opacity && item?.style.opacity === '0') return pose;
      const lamp = lampRefs.current[index];
      if (lamp) lamp.style.opacity = String(.20 * pose.focus);
      if (item) {
        item.style.transform = `translate3d(${pose.x}px,0,0) scale(${pose.scale})`;
        item.style.opacity = String(pose.opacity);
        // At rest the mask is fully open. Release the compositing layer
        // before a vertical scroll carries this print into view.
        item.style.maskImage = pose.cut <= -.055 || !pose.opacity ? 'none' : '';
        item.style.setProperty('--edge', (pose.cut * 100).toFixed(2) + '%');
        item.style.setProperty('--wipe', pose.x < 0 ? '-65deg' : '115deg');
        item.style.pointerEvents = index === exposure.index ? 'auto' : 'none';
        item.style.zIndex = String(Math.round(pose.focus * 10));
      }
      return pose;
    });
    const room = roomRef.current;
    if (room) {
      const angle = -exposure.bearing * Math.PI / 180;
      // Moving the needle must not invalidate the caption, index or reader.
      if (needleRef.current) needleRef.current.style.transform = 'rotate(' + exposure.bearing.toFixed(2) + 'deg)';
      containerRef.current?.style.setProperty('--seam', (exposure.seam * 100).toFixed(2) + '%');
      containerRef.current?.style.setProperty('--glint', exposure.glow.toFixed(3));
      room.style.setProperty('--pan', Math.sin(angle).toFixed(4));
      room.style.setProperty('--travel', Math.min(1, Math.abs(speed) / pitch).toFixed(4));
    }
    rendererRef.current?.render(speed, position, poses);
  }, [pageCount, projects, updatePage]);

  const nearest = useCallback((position: number) =>
    galleryIndex(Math.round(-position / pitchRef.current), pageCount), [pageCount]);

  const stopMotion = useCallback(() => {
    window.clearTimeout(wheelTimer.current);
    glideRef.current = null;
    transitionUntilRef.current = 0;
    const intro = introState.current;
    intro.hasStarted = true;
    intro.isIntroPlaying = false;
    intro.isComplete = true;
    if (sectionRef.current) sectionRef.current.dataset.revealed = 'true';
  }, []);

  const goToPage = useCallback((requested: number, mode: 'glide' | 'step' | 'settle' | 'instant' = 'glide', velocity = 0) => {
    stopMotion();
    const state = sliderState.current;
    const pitch = pitchRef.current;
    state.targetPosition = mode === 'step'
      ? galleryStep(state.targetPosition, pitch, requested)
      : galleryTarget(galleryIndex(requested, pageCount), state.currentPosition, pitch, pageCount);
    const target = nearest(state.targetPosition);
    setIntent(target === pageRef.current ? undefined : target);
    const distance = Math.abs(state.targetPosition - state.currentPosition) / pitch;
    if (mode !== 'instant' && !isReducedMotion && distance > .001) {
      const duration = mode === 'settle' ? 260 + 280 * Math.min(distance, 1)
        : Math.min(1300, 760 + 175 * (distance - 1));
      const slope = releaseSlope(state.targetPosition - state.currentPosition, velocity, duration);
      glideRef.current = { from: state.currentPosition, start: performance.now(), duration, slope };
    } else {
      state.currentPosition = state.targetPosition;
      state.speed = 0;
      paint(state.currentPosition);
    }
    wakeLoopRef.current();
  }, [isReducedMotion, nearest, pageCount, paint, stopMotion]);

  const revealItem = useCallback((index: number) => goToPage(index, 'instant'), [goToPage]);
  const holdFrame = useCallback(() => revealItem(pageRef.current), [revealItem]);

  const openProject = useCallback((index: number, trigger?: HTMLButtonElement) => {
    if (!projects[index]) return;
    setBookmark(undefined);
    if (currentActiveRef.current < 0) {
      originRef.current = index;
      revealItem(index);
      // Safari does not always focus a clicked button before showModal().
      (trigger ?? itemRefs.current[index]?.querySelector('button'))?.focus({ preventScroll: true });
    }
    setCurrentActive(index);
    onRead?.(projects[index].title);
  }, [projects, revealItem, onRead]);

  const handleCloseDetails = useCallback(() => {
    if (location.hash === '#studio' && location.search.includes('work=')) {
      const landing = new URL(location.href);
      landing.searchParams.delete('work');
      try { history.replaceState(history.state, '', landing); } catch { /* Embedded previews */ }
    }
    revealItem(originRef.current);
    setCurrentActive(-1);
    const origin = skillOrigin.current;
    skillOrigin.current = null;
    if (origin) requestAnimationFrame(() => {
      if (origin.trigger instanceof HTMLElement && origin.trigger.isConnected) {
        origin.trigger.focus({ preventScroll: true });
      }
      window.scrollTo({ top: origin.top, behavior: 'instant' });
    });
  }, [revealItem]);

  // Arrive behind the native dialog so closing it returns to the right cover.
  const visitProject = useCallback((index: number) => {
    const section = sectionRef.current;
    if (!section || index < 0) return;
    const inset = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top - inset, behavior: 'instant' });
    openProject(index);
  }, [openProject]);

  // Resolve only the initial, explicit gallery link. Replaying the opening
  // or returning from Skills must not reopen a dismissed work.
  const shared = useRef(false);
  useEffect(() => {
    if (shared.current) return;
    shared.current = true;
    const index = linkedWork(location.href, projects);
    if (index >= 0) visitProject(index);
  }, [projects, visitProject]);

  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  useImperativeHandle(ref, () => ({
    // Mount the first 12 kB proof on the rail and under the glass after
    // the lake arrives. Leave every full-size request to the actual visit.
    prime() {
      if (hasCoarsePointer && !location.hash && !saveData) React.startTransition(() => primeProof(true));
    },
    prepare() {
      // A committed visit can start the full print before the viewport
      // observer fires. Touching the ticket while scrolling never calls this.
      React.startTransition(() => setNearby(true));
      const featured = projects[pageRef.current];
      const art = featured && studioStories[featured.id]?.object;
      return art && studioThumbnail(art);
    },
    openWork(id, locale) {
      const index = projects.findIndex(project => project.id === id);
      if (index < 0) return;
      skillOrigin.current = { top: window.scrollY, trigger: document.activeElement };
      setLanguage(locale);
      visitProject(index);
    },
    openJournal(locale) {
      setLanguage(locale);
      visitProject(projects.findIndex(project => project.id === LETTER_JOURNAL_ID));
    },
  }), [hasCoarsePointer, projects, saveData, visitProject]);

  const exploreSkill = (skillId: string, scrollTop: number) => {
    if (!onExplore) return;
    skillOrigin.current = null;
    handleCloseDetails();
    onExplore({
      title: projects[currentActive].title,
      language,
      skillId,
      reopen: () => {
        visitProject(currentActive);
        setBookmark({ skillId, scrollTop });
      },
    });
  };

  // Mouse and touch interaction handlers
  const handleDragStart = useCallback((clientX: number, startTime = performance.now()) => {
    if (currentActiveRef.current >= 0 || !listRef.current) return;

    stopMotion();
    const state = sliderState.current;
    state.targetPosition = state.initialPosition = state.currentPosition;
    state.dragStartPage = pageRef.current;
    pull.current = undefined;
    setIntent(undefined);
    state.isInteracting = true;
    state.initialMouseX = state.currentMouseX = clientX;
    state.sampleTime = startTime;
    state.velocity = 0;
    state.speed = 0;
    setIsHolding(true);
    isDraggingRef.current = false;
  }, [stopMotion]);

  const handleDragMove = useCallback((clientX: number) => {
    const state = sliderState.current;
    if (!state.isInteracting || currentActiveRef.current >= 0) return;
    const now = performance.now();
    state.velocity = (state.currentMouseX - clientX) / Math.max(8, now - state.sampleTime);
    state.sampleTime = now;
    state.currentMouseX = clientX;
    const diff = clientX - state.initialMouseX;
    if (Math.abs(diff) > 5) isDraggingRef.current = true;
    state.targetPosition = state.initialPosition + diff;
    // Prepare the direction of travel once, not on every pointer event.
    if (Math.abs(diff) > 18 && pull.current !== Math.sign(diff)) {
      pull.current = Math.sign(diff);
      setIntent(galleryIndex(state.dragStartPage - pull.current, pageCount));
    }
    wakeLoopRef.current();
  }, [pageCount]);

  const handleDragEnd = useCallback((cancelled = false) => {
    const state = sliderState.current;
    if (!state.isInteracting) return;
    if (cancelled) isDraggingRef.current = true;
    state.isInteracting = false;
    setIsHolding(false);
    const velocity = !cancelled && performance.now() - state.sampleTime < 120 ? state.velocity : 0;
    const stop = nearest(state.targetPosition);
    if (isDraggingRef.current || state.targetPosition % pitchRef.current !== 0) {
      goToPage(galleryRelease(state.dragStartPage, stop, state.initialMouseX - state.currentMouseX, velocity), 'settle', velocity);
    }
  }, [goToPage, nearest]);

  useEffect(() => {
    const release = () => {
      touchGestureRef.current.lockedAxis = 'y';
      handleDragEnd(true);
    };
    const onVisibility = () => { if (document.hidden) release(); };
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', release);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [handleDragEnd]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch || currentActiveRef.current >= 0) return;
    if (e.touches.length !== 1) {
      isDraggingRef.current = true;
      handleDragEnd(true);
      touchGestureRef.current.lockedAxis = 'y';
      return;
    }
    isDraggingRef.current = false;
    touchGestureRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: performance.now(),
      lockedAxis: 'none',
    };
  }, [handleDragEnd]);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      const touch = e.touches[0];
      if (!touch || currentActiveRef.current >= 0) return;

      const gesture = touchGestureRef.current;
      if (gesture.lockedAxis === 'y') return;

      if (gesture.lockedAxis === 'none') {
        const dx = touch.clientX - gesture.startX;
        const dy = touch.clientY - gesture.startY;
        const nextAxis = resolveStudioTouchAxis(dx, dy);
        if (nextAxis === 'none') return;
        gesture.lockedAxis = nextAxis;
        if (nextAxis === 'y') return;

        // Preserve the initial displacement when the gesture crosses the touch threshold.
        handleDragStart(gesture.startX, gesture.startTime);
      }

      handleDragMove(touch.clientX);
    },
    [handleDragMove, handleDragStart]
  );

  const handleTouchEnd = useCallback((event: React.TouchEvent) => {
    const gesture = touchGestureRef.current;
    if (gesture.lockedAxis === 'x') {
      if (event.cancelable) event.preventDefault();
      handleDragEnd(event.type === 'touchcancel');
      return;
    }
    // Some touch browsers suppress the synthetic click just after a swipe.
    // Accept a fresh, stationary single tap and cancel its duplicate mouse event.
    const touch = event.changedTouches[0];
    if (gesture.lockedAxis !== 'none' || event.type !== 'touchend' || event.touches.length || !touch) return;
    if (Math.hypot(touch.clientX - gesture.startX, touch.clientY - gesture.startY) > 6) return;
    const index = itemRefs.current.findIndex(item => item?.contains(event.target as Node));
    if (index >= 0) {
      if (event.cancelable) event.preventDefault();
      openProject(pageRef.current);
    }
  }, [handleDragEnd, openProject]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const action = resolveStudioKeyboardAction({
      key: event.key,
      currentActive: currentActiveRef.current,
      projectCount: projects.length,
    });
    if (action.type === 'none') {
      if (event.key === 'Enter' && event.target === containerRef.current) {
        event.preventDefault();
        openProject(pageRef.current);
      }
      return;
    }
    event.preventDefault();
    if (action.type === 'close-details') return handleCloseDetails();
    if (action.type === 'select-project') return openProject(action.nextIndex);

    const focused = itemRefs.current.findIndex(item => item?.contains(event.target as Node));
    if (focused >= 0) {
      const index = action.type === 'jump-start' ? 0 : action.type === 'jump-end'
        ? projects.length - 1 : galleryIndex(focused + action.direction, pageCount);
      if (projects[index]) {
        revealItem(index);
        itemRefs.current[index]?.querySelector('button')?.focus({ preventScroll: true });
      }
      return;
    }
    if (action.type === 'jump-start' || action.type === 'jump-end') {
      goToPage(action.type === 'jump-start' ? 0 : pageCount - 1);
    } else if (!event.repeat || !glideRef.current) {
      goToPage(action.direction, 'step');
    }
  }, [goToPage, handleCloseDetails, openProject, pageCount, projects, revealItem]);

  // A ticket can prepare the prints before the room enters the viewport.
  // Keep the track, wheel handlers and viewport observer alive throughout.
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (nearby || !sectionEl) return;
    const preloadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          preloadObserver.disconnect();
          React.startTransition(() => setNearby(true));
        }
      },
      // The interlude is at least 166px tall. Let the lake load first until
      // a scroll, explicit navigation or ticket interaction signals a visit.
      { rootMargin: '32px 0px 145px 0px', threshold: 0 }
    );
    preloadObserver.observe(sectionEl);
    return () => preloadObserver.disconnect();
  }, [nearby]);

  useEffect(() => {
    if (!nearby || isReducedMotion) return;
    let isCancelled = false;
    const initEffects = async () => {
      try {
        const gpu = await probeGpuCapabilities();
        if (isCancelled || !containerRef.current) return;

        if (!gpu.canUseStudioWebGL) return;
        const { StudioRenderer } = await import('./StudioRenderer');
        if (isCancelled || !containerRef.current) return;
        const validImages = imageRefs.current.filter(Boolean) as HTMLImageElement[];
        if (validImages.length > 0) {
          rendererRef.current = new StudioRenderer(containerRef.current, validImages, {
            getTrackX: () => sliderState.current.currentPosition,
            onNeedsRender: () => wakeLoopRef.current(),
          });
          wakeLoopRef.current();
        }
      } catch {
        // Fallback gracefully to high-performance styled HTML/CSS image layer
      }
    };

    void initEffects();
    return () => {
      isCancelled = true;
      rendererRef.current?.dispose();
      rendererRef.current = null;
    };
  }, [nearby, isReducedMotion]);

  // Visibility, geometry and on-demand motion.
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || typeof window === 'undefined') return;

    let isCancelled = false;
    let previousFrameMs = 0;

    if (isReducedMotion) stopMotion();

    const stopLoop = () => {
      if (sliderState.current.rafId !== 0) {
        cancelAnimationFrame(sliderState.current.rafId);
        sliderState.current.rafId = 0;
      }
    };

    const step = (nowMs: number) => {
      const state = sliderState.current;
      state.rafId = 0;

      if (
        isCancelled ||
        !isInViewportRef.current ||
        !isPageVisibleRef.current ||
        isReducedMotion
      ) {
        return;
      }

      const listEl = listRef.current;
      const intro = introState.current;
      const frameMs = nowMs - previousFrameMs;
      previousFrameMs = nowMs;

      // Handle kinetic intro glide (outQuint with deceleration speed)
      if (intro.isIntroPlaying && !intro.isComplete) {
        const elapsed = Math.max(0, nowMs - intro.startTime);
        const progress = Math.min(1, elapsed / intro.duration);
        // outQuint: 1 - (1 - progress)^5
        const quintOut = 1 - Math.pow(1 - progress, 5);
        const remaining = 1 - quintOut;

        state.currentPosition = intro.initialOffset * remaining;
        state.targetPosition = 0;
        state.speed = -remaining * intro.initialOffset;

        if (progress >= 1) {
          intro.isIntroPlaying = false;
          intro.isComplete = true;
          state.currentPosition = 0;
          state.targetPosition = 0;
          state.speed = 0;
        }
      } else if (glideRef.current) {
        // Buttons ease in and out. Dragging interrupts at the visible position.
        const { from, start, duration, slope } = glideRef.current;
        const progress = galleryGlide(nowMs - start, duration, slope);
        state.currentPosition = from + (state.targetPosition - from) * progress;
        state.speed = (from - state.targetPosition) * 4 * progress * (1 - progress);
        if (progress === 1) glideRef.current = null;
      } else if (listEl) {
        state.currentPosition = advanceStudioTrack(
          state.currentPosition,
          state.targetPosition,
          state.isInteracting ? frameMs * 5.5 : frameMs
        );

        state.speed = Math.round((state.currentPosition - state.targetPosition) * 100) / 100;
      }

      const continueLoop = shouldStudioLoopContinue({
        isInViewport: isInViewportRef.current,
        isPageVisible: isPageVisibleRef.current,
        isReducedMotion,
        isIntroPlaying: intro.isIntroPlaying,
        currentPosition: state.currentPosition,
        targetPosition: state.targetPosition,
        speed: state.speed,
        transitionUntilMs: transitionUntilRef.current,
        nowMs,
      });

      if (!continueLoop) {
        state.currentPosition = state.targetPosition;
        state.speed = 0;
      }

      paint(state.currentPosition, state.speed, true);

      if (continueLoop) {
        state.rafId = requestAnimationFrame(step);
      }
    };

    const wakeLoop = () => {
      if (isCancelled || !isInViewportRef.current || !isPageVisibleRef.current) return;
      // Reduced motion still needs a committed transform for every input and resize.
      if (isReducedMotion) {
        const state = sliderState.current;
        state.currentPosition = state.targetPosition;
        state.speed = 0;
        paint(state.currentPosition);
        return;
      }
      if (sliderState.current.rafId === 0) {
        previousFrameMs = performance.now();
        sliderState.current.rafId = requestAnimationFrame(step);
      }
    };

    wakeLoopRef.current = wakeLoop;
    updateTrackBoundsCache();

    // Viewport visibility observer: trigger intro on first entry & pause/resume RAF/WebGL cleanly
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isInViewportRef.current = entry.isIntersecting;
        sectionEl.dataset.paused = String(!entry.isIntersecting || !isPageVisibleRef.current);
        if (entry.isIntersecting) {
          updateTrackBoundsCache();
          sectionEl.dataset.revealed = 'true';
          // Touch uses the scroll-driven approach of the frame and print.
          // Avoid a second, sideways glide beneath the reader's finger.
          if (!introState.current.hasStarted && hasCoarsePointer) {
            introState.current.hasStarted = true;
            introState.current.isComplete = true;
          }
          if (!introState.current.hasStarted && !isReducedMotion) {
            introState.current.hasStarted = true;
            introState.current.isIntroPlaying = true;
            introState.current.startTime = performance.now();

            const initialOffset = pitchRef.current * .08;
            introState.current.initialOffset = initialOffset;
            sliderState.current.currentPosition = initialOffset;
            sliderState.current.targetPosition = 0;
            transitionUntilRef.current = performance.now() + introState.current.duration;
            paint(initialOffset);
          }
          wakeLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: '0px 0px -24px', threshold: 0 }
    );
    intersectionObserver.observe(sectionEl);

    // Tab visibility observer: pause animation/GPU work while tab is hidden
    const handleVisibilityChange = () => {
      isPageVisibleRef.current = document.visibilityState !== 'hidden';
      sectionEl.dataset.paused = String(!isInViewportRef.current || !isPageVisibleRef.current);
      if (!isPageVisibleRef.current) {
        stopLoop();
      } else if (isInViewportRef.current) {
        wakeLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cache snap positions on resize, independently of the animation loop.
    let listResizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && listRef.current) {
      listResizeObserver = new ResizeObserver(() => {
        updateTrackBoundsCache();
        wakeLoop();
      });
      listResizeObserver.observe(listRef.current);
    }

    const handleWindowResize = () => {
      updateTrackBoundsCache();
      wakeLoop();
    };
    window.addEventListener('resize', handleWindowResize, { passive: true });

    // Native non-passive wheel listener so Shift+Wheel & horizontal trackpad swipes
    // move Studio horizontally while calling preventDefault(), whereas normal vertical
    // wheel events pass straight through to native vertical page scrolling.
    const containerEl = containerRef.current;
    const handleNativeWheel = (e: WheelEvent) => {
      if (currentActiveRef.current >= 0 || sliderState.current.isInteracting || !listRef.current) return;

      const intent = resolveStudioWheelIntent({
        deltaX: e.deltaX,
        deltaY: e.deltaY,
        shiftKey: e.shiftKey,
      });

      if (intent.mode !== 'horizontal') {
        return;
      }

      if (intent.shouldPreventDefault && e.cancelable) {
        e.preventDefault();
      }

      if (glideRef.current) sliderState.current.targetPosition = sliderState.current.currentPosition;
      stopMotion();
      sliderState.current.targetPosition -= intent.delta * 1.25;
      wakeLoop();
      wheelTimer.current = window.setTimeout(() => {
        if (!sliderState.current.isInteracting) goToPage(nearest(sliderState.current.targetPosition), 'settle');
      }, 160);
    };

    if (containerEl) {
      containerEl.addEventListener('wheel', handleNativeWheel, { passive: false });
    }

    return () => {
      isCancelled = true;
      window.clearTimeout(wheelTimer.current);
      stopLoop();
      if (containerEl) {
        containerEl.removeEventListener('wheel', handleNativeWheel);
      }
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleWindowResize);
      if (listResizeObserver) {
        listResizeObserver.disconnect();
      }
    };
  }, [goToPage, hasCoarsePointer, isReducedMotion, nearest, paint, stopMotion, updateTrackBoundsCache]);

  const featured = projects[page];
  if (!featured) return null;
  const ahead = nextPrint(page, pageCount, settled.has(featured.id), intent, saveData);
  const story = studioStories[featured.id];
  const chinese = language === 'zh-CN';
  const translation = chinese ? story?.['zh-CN'] : undefined;
  const digits = (value: number) => String(value).padStart(2, '0');

  return (
    <section id="studio" ref={sectionRef} aria-label={chinese ? '作品展厅' : 'Studio Showcase'} data-work={featured.id}
      onKeyDown={handleKeyDown}>
      <div ref={roomRef} className="gallery-room" aria-hidden="true">
        {projects.map((project, i) => <div className="gallery-light" key={project.id}
          data-work={project.id} ref={el => { lampRefs.current[i] = el; }} />)}
      </div>
      <div className="studio-stage" lang={language}>
        <header className="studio-head">
          <h2 className="studio-kicker">02 <span aria-hidden="true" /> <em>{chinese ? '作品展厅' : 'Selected works'}</em></h2>
          <StudioIndex current={page} onOpen={holdFrame} language={language} projects={projects} onSelect={openProject} />
        </header>
        <div ref={captionRef} className="work-caption">
          <div key={featured.id} className="work-text">
            <h3 lang="en" className="work-title"><ProjectTitle text={featured.title} /></h3>
            <p className="work-label">
              {translation?.summary || featured.details.summary || featured.category}
              {featured.year && <time>{featured.year}</time>}
            </p>
            <p className="studio-introduction">
              {translation?.lead ?? story?.introduction ?? featured.details.description}
            </p>
          </div>
          <button type="button" className="work-inspect" aria-haspopup="dialog"
            onClick={event => openProject(page, event.currentTarget)}>
            {chinese
              ? (featured.readings ? '阅读博客' : '查看作品')
              : (featured.readings ? 'Read the journal' : 'View project')}
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="currentColor" aria-hidden="true">
              <circle cx="22" cy="22" r="20" opacity=".54" />
              <circle cx="22" cy="22" r="17" strokeDasharray="1 3.45" opacity=".56" />
              <path d="M14 22h16m-7-6q2 5 8 6-6 1-8 6" />
            </svg>
          </button>
        </div>
        <div className="studio-mount">
          <PlateFrame count={pageCount} needle={needleRef} />
          <div
            ref={containerRef}
            role="region"
            aria-label={chinese ? '作品展厅' : 'Selected works'}
            aria-roledescription={chinese ? '轮播' : 'carousel'}
            aria-describedby="studio-hint"
            tabIndex={0}
            onClickCapture={event => {
              // A drag can emit click long after mouseup, particularly after blur.
              // The next press clears the gesture. Keyboard/AT activation has detail 0.
              if (isDraggingRef.current && event.detail > 0) {
                event.preventDefault();
                event.stopPropagation();
              }
            }}
            onMouseDown={(event) => { if (event.button === 0) handleDragStart(event.clientX); }}
            onMouseMove={(event) => handleDragMove(event.clientX)}
            onMouseUp={() => handleDragEnd()}
            onMouseLeave={() => handleDragEnd()}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            className="studio-window"
            data-dragging={isHolding}
          >
            <ul ref={listRef} className="studio-track">
              {projects.map((item, index) => (
                <StudioItem
                  key={item.id}
                  {...slots[index]}
                  chinese={chinese}
                  project={item}
                  featured={page === index}
                  requestFull={nearby && (index === page || index === ahead || settled.has(item.id))}
                  onSettled={markSettled}
                  ready={nearby || (proofReady && index === 0)}
                  trackLight={!isReducedMotion && !hasCoarsePointer && !isHolding && currentActive < 0}
                  index={index}
                  onFocusItem={revealItem}
                  onToggleActive={openProject}
                />
              ))}
            </ul>
          </div>
          <WorkLink project={featured} chinese={chinese} onCopy={holdFrame} />
        </div>
        <div className="studio-foot">
          <StudioArrows language={language} subject="group" previous={() => goToPage(-1, 'step')} next={() => goToPage(1, 'step')}
            atStart={pageCount < 2} atEnd={pageCount < 2} />
          <span role="status" aria-atomic="true" className="sr-only">
            {featured.title} · {chinese ? `第 ${page+1} 件，共 ${pageCount} 件` : `${page+1} of ${pageCount}`}
          </span>
          <p id="studio-hint" className="sr-only">
            {chinese ? '滑动、拖动或按方向键切换作品。按回车键查看详情。' : 'Swipe, drag or use the arrow keys to change works. Enter opens the project.'}
          </p>
          <div aria-hidden="true" className="studio-folio-no">
            <span>{digits(page + 1)}</span><i />{digits(pageCount)}
          </div>
          <div className="studio-scale" role="group" aria-label={chinese ? '选择作品' : 'Spotlight a work'}>
            {projects.map((project, index) => (
              <button key={project.id} type="button" aria-label={(chinese ? '展示 ' : 'Show ') + project.title}
                aria-current={index === page ? 'true' : undefined} onClick={() => goToPage(index)}>
                <StudioProof project={project} ready={nearby || (proofReady && index === 0)} />
                <span aria-hidden="true">{project.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      {projects[currentActive] && (
        <StudioDetails settings={settings} onSettings={setSettings}
          positions={readingPositions.current} project={projects[currentActive]} index={currentActive} count={projects.length}
          language={language} onLanguage={setLanguage}
          onExplore={onExplore ? exploreSkill : undefined} bookmark={bookmark}
          onClose={handleCloseDetails} onSelect={openProject} />
      )}
    </section>
  );
});

StudioSection.displayName = 'StudioSection';
