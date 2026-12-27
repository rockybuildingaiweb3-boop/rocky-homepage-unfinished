import type { ReadingPlace } from '../../features/scroll/readingPlace';
import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import React, { memo, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { STUDIO_PROJECTS } from '../../data/studioProjects';
import { studioStories } from '../../data/studioStories';
import { LETTER_JOURNAL_ID } from '../../data/site/gardenLetter';
import {
  useDeviceCapabilities,
  probeGpuCapabilities,
} from '../../hooks/useDeviceCapabilities';
import type { StudioRenderer } from './StudioRenderer';
import { StudioLoupe } from './StudioLoupe';
import { StudioIndex } from './StudioIndex';
import { StudioArrows } from './StudioArrows';
import { PlateFrame, ProjectTitle, StudioPlate } from './StudioPlate';
import './studio.css';
import './engraving.css';
import { StudioItem } from './StudioItem';
import { StudioDetails } from './StudioDetails';
import {
  galleryGlide,
  galleryIndex,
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
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const imageRefs = useRef<(HTMLImageElement | null)[]>([]);

  // Reading positions only live as long as this page. Never store browsing
  // history in storage or send it with a link.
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

  const [nearby, setNearby] = useState(false);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const { prefersReducedMotion: isReducedMotion, hasCoarsePointer } = useDeviceCapabilities();
  const [page, setPage] = useState(0);
  const pageCount = projects.length;
  const pageRef = useRef(0);
  const pitchRef = useRef(1);

  // Visibility & transition gating for on-demand RAF/WebGL rendering
  const isInViewportRef = useRef<boolean>(false);
  const isPageVisibleRef = useRef<boolean>(
    typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true
  );
  const transitionUntilRef = useRef<number>(0);
  const glideRef = useRef<{ from: number; start: number } | null>(null);

  // Slider motion & animation state
  const sliderState = useRef({
    initialMouseX: 0,
    currentMouseX: 0,
    initialPosition: 0,
    targetPosition: 0,
    currentPosition: 0,
    speed: 0,
    dragStartPage: 0,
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
  const dragEndTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchGestureRef = useRef<{
    startX: number;
    startY: number;
    lockedAxis: TouchAxisLock;
  }>({
    startX: 0,
    startY: 0,
    lockedAxis: 'none',
  });

  const updatePage = useCallback((next: number) => {
    if (pageRef.current === next) return;
    pageRef.current = next;
    setPage(next);
  }, []);

  // The list is one bay wide. Its children are positioned about that axis.
  const updateTrackBoundsCache = useCallback(() => {
    const pitch = listRef.current?.offsetWidth;
    if (!pitch || pitch === pitchRef.current) return;
    const state = sliderState.current;
    const ratio = pitch / pitchRef.current;
    state.currentPosition *= ratio;
    state.targetPosition *= ratio;
    state.initialPosition *= ratio;
    if (glideRef.current) glideRef.current.from *= ratio;
    pitchRef.current = pitch;
  }, []);

  const paint = useCallback((position: number, speed = 0) => {
    const pitch = pitchRef.current;
    const poses = projects.map((_, index) => {
      const pose = galleryPose(index, position, pitch, pageCount);
      const item = itemRefs.current[index];
      if (item) {
        item.style.transform = `translate3d(${pose.x}px,0,0) scale(${pose.scale})`;
        item.style.opacity = String(pose.opacity);
        item.style.setProperty('--edge', (pose.cut * 100).toFixed(2) + '%');
        item.style.setProperty('--wipe', pose.x < 0 ? '-65deg' : '115deg');
        item.style.pointerEvents = pose.focus >= .5 ? 'auto' : 'none';
        item.style.zIndex = String(Math.round(pose.focus * 10));
      }
      return pose;
    });
    const room = sectionRef.current;
    if (room) {
      const angle = (position / pitch) * 2 * Math.PI / Math.max(1, pageCount);
      room.style.setProperty('--pan', Math.sin(angle).toFixed(4));
      room.style.setProperty('--travel', Math.min(1, Math.abs(speed) / pitch).toFixed(4));
    }
    rendererRef.current?.render(speed, position, poses);
  }, [pageCount, projects]);

  const nearest = useCallback((position: number) =>
    galleryIndex(Math.round(-position / pitchRef.current), pageCount), [pageCount]);

  const stopMotion = useCallback(() => {
    glideRef.current = null;
    transitionUntilRef.current = 0;
    const intro = introState.current;
    intro.hasStarted = true;
    intro.isIntroPlaying = false;
    intro.isComplete = true;
    setIsRevealed(true);
  }, []);

  const goToPage = useCallback((requested: number, mode: 'glide' | 'settle' | 'instant' = 'glide') => {
    const next = galleryIndex(requested, pageCount);
    stopMotion();
    updatePage(next);
    const state = sliderState.current;
    state.targetPosition = galleryTarget(next, state.currentPosition, pitchRef.current, pageCount);
    if (mode === 'glide' && !isReducedMotion && state.currentPosition !== state.targetPosition) {
      glideRef.current = { from: state.currentPosition, start: performance.now() };
    } else if (mode === 'instant' || isReducedMotion) {
      state.currentPosition = state.targetPosition;
      state.speed = 0;
      paint(state.currentPosition);
    }
    wakeLoopRef.current();
  }, [isReducedMotion, pageCount, paint, stopMotion, updatePage]);

  const revealItem = useCallback((index: number) => goToPage(index, 'instant'), [goToPage]);

  const openProject = useCallback((index: number, trigger?: HTMLButtonElement) => {
    if (isDraggingRef.current || !projects[index]) return;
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

  useImperativeHandle(ref, () => ({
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
  }), [projects, visitProject]);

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
  const handleDragStart = useCallback((clientX: number) => {
    if (currentActiveRef.current >= 0 || !listRef.current) return;

    if (glideRef.current) {
      const visible = sliderState.current.currentPosition;
      sliderState.current.targetPosition = visible;
      updatePage(nearest(visible));
    }
    stopMotion();
    if (dragEndTimerRef.current !== null) clearTimeout(dragEndTimerRef.current);
    sliderState.current.dragStartPage = pageRef.current;
    sliderState.current.isInteracting = true;
    sliderState.current.initialMouseX = clientX;
    sliderState.current.currentMouseX = clientX;
    sliderState.current.initialPosition = sliderState.current.currentPosition;

    setIsHolding(true);
    isDraggingRef.current = false;
    wakeLoopRef.current();
  }, [nearest, stopMotion, updatePage]);

  const handleDragMove = useCallback((clientX: number) => {
    if (!sliderState.current.isInteracting || currentActiveRef.current >= 0) return;
    sliderState.current.currentMouseX = clientX;

    const diff = (clientX - sliderState.current.initialMouseX) * -1;
    if (Math.abs(diff) > 5) {
      isDraggingRef.current = true;
    }

    const target = sliderState.current.initialPosition - diff;
    sliderState.current.targetPosition = target;
    updatePage(nearest(target));
    wakeLoopRef.current();
  }, [nearest, updatePage]);

  const handleDragEnd = useCallback(() => {
    if (!sliderState.current.isInteracting) return;
    sliderState.current.isInteracting = false;
    setIsHolding(false);
    const state = sliderState.current;
    const distance = state.initialMouseX - state.currentMouseX;
    const settled = nearest(state.targetPosition);
    const flick = settled === state.dragStartPage && Math.abs(distance) > 48;
    if (isDraggingRef.current || state.targetPosition % pitchRef.current !== 0) {
      goToPage(flick ? settled + Math.sign(distance) : settled, 'settle');
    }
    if (dragEndTimerRef.current !== null) {
      clearTimeout(dragEndTimerRef.current);
    }
    dragEndTimerRef.current = setTimeout(() => {
      dragEndTimerRef.current = null;
      isDraggingRef.current = false;
    }, 50);
  }, [goToPage, nearest]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch || currentActiveRef.current >= 0) return;
    if (e.touches.length !== 1) {
      handleDragEnd();
      touchGestureRef.current.lockedAxis = 'y';
      return;
    }
    isDraggingRef.current = false;
    touchGestureRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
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
        handleDragStart(gesture.startX);
      }

      handleDragMove(touch.clientX);
    },
    [handleDragMove, handleDragStart]
  );

  const handleTouchEnd = useCallback((event: React.TouchEvent) => {
    const gesture = touchGestureRef.current;
    if (gesture.lockedAxis === 'x') {
      if (event.cancelable) event.preventDefault();
      handleDragEnd();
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
      openProject(index);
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
    goToPage(action.type === 'jump-start' ? 0 : action.type === 'jump-end'
      ? pageCount - 1 : pageRef.current + action.direction);
  }, [goToPage, handleCloseDetails, openProject, pageCount, projects, revealItem]);

  // Initialize WebGL, Intersection/Visibility Pause, ResizeObserver, and On-Demand Animation Loop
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
        const { from, start } = glideRef.current;
        const progress = galleryGlide(nowMs - start);
        state.currentPosition = from + (state.targetPosition - from) * progress;
        state.speed = (from - state.targetPosition) * 4 * progress * (1 - progress);
        if (progress === 1) glideRef.current = null;
      } else if (listEl) {
        state.currentPosition = advanceStudioTrack(
          state.currentPosition,
          state.targetPosition,
          frameMs
        );

        state.speed = Math.round((state.currentPosition - state.targetPosition) * 100) / 100;
      }

      const continueLoop = shouldStudioLoopContinue({
        isInViewport: isInViewportRef.current,
        isPageVisible: isPageVisibleRef.current,
        isReducedMotion,
        isIntroPlaying: intro.isIntroPlaying,
        isInteracting: state.isInteracting,
        currentPosition: state.currentPosition,
        targetPosition: state.targetPosition,
        speed: state.speed,
        transitionUntilMs: transitionUntilRef.current,
        nowMs,
      });

      if (!continueLoop && !intro.isIntroPlaying && !state.isInteracting) {
        state.currentPosition = state.targetPosition;
        state.speed = 0;
      }

      paint(state.currentPosition, state.speed);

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
          setIsRevealed(true);
          if (!introState.current.hasStarted && !isReducedMotion) {
            introState.current.hasStarted = true;
            introState.current.isIntroPlaying = true;
            introState.current.startTime = performance.now();

            const initialOffset = pitchRef.current * .08;
            introState.current.initialOffset = initialOffset;
            sliderState.current.currentPosition = initialOffset;
            sliderState.current.targetPosition = 0;
            transitionUntilRef.current = performance.now() + introState.current.duration;
          }
          updateTrackBoundsCache();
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

    let hasInitializedWebGL = false;
    const initEffects = async () => {
      if (hasInitializedWebGL) return;
      hasInitializedWebGL = true;
      try {
        if (isReducedMotion) return;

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
          wakeLoop();
        }
      } catch {
        // Fallback gracefully to high-performance styled HTML/CSS image layer
      }
    };

    const preloadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          preloadObserver.disconnect();
          setNearby(true);
        }
      },
      { rootMargin: '130px 0px 550px 0px', threshold: 0 }
    );
    if (nearby) initEffects();
    else preloadObserver.observe(sectionEl);

    // Native non-passive wheel listener so Shift+Wheel & horizontal trackpad swipes
    // move Studio horizontally while calling preventDefault(), whereas normal vertical
    // wheel events pass straight through to native vertical page scrolling.
    const containerEl = containerRef.current;
    let wheelTimer: number | undefined;
    const handleNativeWheel = (e: WheelEvent) => {
      if (currentActiveRef.current >= 0 || !listRef.current) return;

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
      updatePage(nearest(sliderState.current.targetPosition));
      wakeLoop();
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        if (!sliderState.current.isInteracting) goToPage(pageRef.current, 'settle');
      }, 160);
    };

    if (containerEl) {
      containerEl.addEventListener('wheel', handleNativeWheel, { passive: false });
    }

    return () => {
      isCancelled = true;
      window.clearTimeout(wheelTimer);
      stopLoop();
      if (dragEndTimerRef.current !== null) {
        clearTimeout(dragEndTimerRef.current);
        dragEndTimerRef.current = null;
      }
      if (containerEl) {
        containerEl.removeEventListener('wheel', handleNativeWheel);
      }
      preloadObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleWindowResize);
      if (listResizeObserver) {
        listResizeObserver.disconnect();
      }
      if (rendererRef.current) {
        rendererRef.current.dispose();
        rendererRef.current = null;
      }
    };
  }, [goToPage, isReducedMotion, nearest, nearby, paint, stopMotion, updatePage, updateTrackBoundsCache]);

  const featured = projects[page];
  if (!featured) return null;
  const story = studioStories[featured.id];
  const object = story?.object;
  const chinese = language === 'zh-CN';
  const translation = chinese ? story?.['zh-CN'] : undefined;
  const digits = (value: number) => String(value).padStart(2, '0');

  return (
    <section id="studio" ref={sectionRef} aria-label={chinese ? '作品展厅' : 'Studio Showcase'} data-work={featured.id}
      data-revealed={isRevealed || isReducedMotion} onKeyDown={handleKeyDown}>
      <div className="gallery-room" aria-hidden="true">
        <div className="gallery-light" key={featured.id} />
      </div>
      <div className="studio-stage" lang={language}>
        <header className="studio-head">
          <h2 className="studio-kicker">02 <span aria-hidden="true" /> <em>{chinese ? '作品展厅' : 'Selected works'}</em></h2>
          <StudioIndex language={language} projects={projects} onSelect={openProject} />
        </header>
        <div className="work-caption">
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
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="M1 15 14 2M3 2h11v11" />
            </svg>
          </button>
        </div>
        <div className="studio-mount">
          <PlateFrame key={featured.id} />
          <div
            ref={containerRef}
            role="region"
            aria-label={chinese ? '作品展厅' : 'Selected works'}
            aria-roledescription={chinese ? '轮播' : 'carousel'}
            aria-describedby="studio-hint"
            tabIndex={0}
            onMouseDown={(event) => { if (event.button === 0) handleDragStart(event.clientX); }}
            onMouseMove={(event) => handleDragMove(event.clientX)}
            onMouseUp={handleDragEnd}
            onMouseLeave={handleDragEnd}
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
                  ref={(el) => { itemRefs.current[index] = el; }}
                  imageRef={(el) => { imageRefs.current[index] = el; }}
                  chinese={chinese}
                  project={item}
                  featured={page === index}
                  eager={nearby && (isRevealed || index < 2)}
                  ready={nearby}
                  trackLight={!isReducedMotion && !hasCoarsePointer && !isHolding && currentActive < 0}
                  index={index}
                  onFocusItem={revealItem}
                  onToggleActive={openProject}
                />
              ))}
            </ul>
          </div>
          {object && <StudioLoupe language={language} key={object.src} art={object} title={featured.title} />}
        </div>
        <div className="studio-foot">
          <StudioArrows language={language} subject="group" previous={() => goToPage(page - 1)} next={() => goToPage(page + 1)}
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
                <StudioPlate project={project} objectSrc={studioStories[project.id]?.object.src} ready={nearby} eager={nearby && isRevealed} />
                <span aria-hidden="true">{project.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      {projects[currentActive] && (
        <StudioDetails positions={readingPositions.current} project={projects[currentActive]} index={currentActive} count={projects.length}
          language={language} onLanguage={setLanguage}
          onExplore={onExplore ? exploreSkill : undefined} bookmark={bookmark}
          onClose={handleCloseDetails} onSelect={openProject} />
      )}
    </section>
  );
});

StudioSection.displayName = 'StudioSection';
