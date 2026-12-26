import React, { memo, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { STUDIO_PROJECTS } from '../../data/studioProjects';
import { LETTER_JOURNAL_ID } from '../../data/site/gardenLetter';
import {
  useDeviceCapabilities,
  probeGpuCapabilities,
} from '../../hooks/useDeviceCapabilities';
import { StudioRenderer } from './StudioRenderer';
import { StudioIndex } from './StudioIndex';
import { StudioArrows } from './StudioArrows';
import { CelestialDial } from '../ceremony/CelestialDial';
import './studio.css';
import './engraving.css';
import { StudioItem } from './StudioItem';
import { StudioDetails } from './StudioDetails';
import {
  studioTrackStops,
  advanceStudioTrack,
  nearestStudioStop,
  studioPageForItem,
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
}

interface StudioSectionProps {
  ref?: React.Ref<StudioHandle>;
  onExplore?: (visit: ProjectVisit) => void;
  projects?: StudioProject[];
}

export const StudioSection: React.FC<StudioSectionProps> = memo(({
  ref,
  projects = STUDIO_PROJECTS,
  onExplore,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const imageRefs = useRef<(HTMLImageElement | null)[]>([]);

  const [currentActive, setCurrentActive] = useState<number>(-1);
  const [restoreSkill, setRestoreSkill] = useState<string>();
  const [language, setLanguage] = useState<'en' | 'zh-CN'>('en');
  const originRef = useRef(0);
  const currentActiveRef = useRef<number>(-1);
  currentActiveRef.current = currentActive;

  const [isHolding, setIsHolding] = useState<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);

  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const { prefersReducedMotion: isReducedMotion, hasCoarsePointer } = useDeviceCapabilities();
  const [page, setPage] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const pageRef = useRef(0);
  const stopsRef = useRef([0]);

  // Visibility & transition gating for on-demand RAF/WebGL rendering
  const isInViewportRef = useRef<boolean>(false);
  const isPageVisibleRef = useRef<boolean>(
    typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true
  );
  const transitionUntilRef = useRef<number>(0);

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

  const updateTrackBoundsCache = useCallback(() => {
    const list = listRef.current;
    const width = containerRef.current?.clientWidth;
    if (!list || !width) return;
    const offsets = itemRefs.current.slice(0, projects.length).map(item => item?.offsetLeft ?? 0);
    const stops = studioTrackStops(offsets, list.scrollWidth - width);
    stopsRef.current = stops;
    setPageCount(stops.length);
    const focused = itemRefs.current.findIndex(item => item?.contains(document.activeElement));
    const index = currentActiveRef.current >= 0 ? currentActiveRef.current : focused;
    const next = index < 0
      ? Math.min(pageRef.current, stops.length - 1)
      : studioPageForItem(index, pageRef.current, projects.length, stops.length);
    updatePage(next);
    if (!sliderState.current.isInteracting) sliderState.current.targetPosition = -stops[next];
  }, [projects.length, updatePage]);

  const stopIntro = useCallback(() => {
    const intro = introState.current;
    intro.hasStarted = true;
    intro.isIntroPlaying = false;
    intro.isComplete = true;
    setIsRevealed(true);
  }, []);

  const goToPage = useCallback((requested: number, instant = false) => {
    const stops = stopsRef.current;
    const next = Math.max(0, Math.min(stops.length - 1, requested));
    stopIntro();
    updatePage(next);
    const state = sliderState.current;
    state.targetPosition = -stops[next];
    if (instant) {
      state.currentPosition = state.targetPosition;
      state.speed = 0;
      if (listRef.current) listRef.current.style.transform = `translate3d(${state.targetPosition}px,0,0)`;
    }
    wakeLoopRef.current();
  }, [stopIntro, updatePage]);

  const revealItem = useCallback((index: number) => {
    const next = studioPageForItem(index, pageRef.current, projects.length, stopsRef.current.length);
    goToPage(next, true);
  }, [goToPage, projects.length]);

  const openProject = useCallback((index: number) => {
    if (isDraggingRef.current || !projects[index]) return;
    setRestoreSkill(undefined);
    if (currentActiveRef.current < 0) {
      originRef.current = index;
      revealItem(index);
      // Safari does not always focus a clicked button before showModal().
      itemRefs.current[index]?.querySelector('button')?.focus({ preventScroll: true });
    }
    setCurrentActive(index);
  }, [projects, revealItem]);

  const handleCloseDetails = useCallback(() => {
    revealItem(originRef.current);
    setCurrentActive(-1);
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
    openJournal(locale) {
      setLanguage(locale);
      visitProject(projects.findIndex(project => project.id === LETTER_JOURNAL_ID));
    },
  }), [projects, visitProject]);

  const exploreSkill = (skillId: string) => {
    if (!onExplore) return;
    handleCloseDetails();
    onExplore({
      title: projects[currentActive].title,
      skillId,
      reopen: () => {
        visitProject(currentActive);
        setRestoreSkill(skillId);
      },
    });
  };

  // Mouse and touch interaction handlers
  const handleDragStart = useCallback((clientX: number) => {
    if (currentActiveRef.current >= 0 || !listRef.current) return;

    stopIntro();
    if (dragEndTimerRef.current !== null) clearTimeout(dragEndTimerRef.current);
    sliderState.current.dragStartPage = pageRef.current;
    sliderState.current.isInteracting = true;
    sliderState.current.initialMouseX = clientX;
    sliderState.current.currentMouseX = clientX;
    sliderState.current.initialPosition = sliderState.current.currentPosition;

    setIsHolding(true);
    isDraggingRef.current = false;
    wakeLoopRef.current();
  }, [stopIntro]);

  const handleDragMove = useCallback((clientX: number) => {
    if (!sliderState.current.isInteracting || currentActiveRef.current >= 0) return;
    sliderState.current.currentMouseX = clientX;

    const diff = (clientX - sliderState.current.initialMouseX) * -1;
    if (Math.abs(diff) > 5) {
      isDraggingRef.current = true;
    }

    const end = stopsRef.current[stopsRef.current.length - 1];
    const target = Math.max(-end, Math.min(0, sliderState.current.initialPosition - diff));
    sliderState.current.targetPosition = target;
    updatePage(nearestStudioStop(stopsRef.current, target));
    wakeLoopRef.current();
  }, [updatePage]);

  const handleDragEnd = useCallback(() => {
    if (!sliderState.current.isInteracting) return;
    sliderState.current.isInteracting = false;
    setIsHolding(false);
    const state = sliderState.current;
    const distance = state.initialMouseX - state.currentMouseX;
    const nearest = nearestStudioStop(stopsRef.current, state.targetPosition);
    const flick = nearest === state.dragStartPage && Math.abs(distance) > 48;
    if (isDraggingRef.current) goToPage(flick ? nearest + Math.sign(distance) : nearest);
    if (dragEndTimerRef.current !== null) {
      clearTimeout(dragEndTimerRef.current);
    }
    dragEndTimerRef.current = setTimeout(() => {
      dragEndTimerRef.current = null;
      isDraggingRef.current = false;
    }, 50);
  }, [goToPage]);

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
        ? projects.length - 1 : focused + action.direction;
      if (projects[index]) {
        revealItem(index);
        itemRefs.current[index]?.querySelector('button')?.focus({ preventScroll: true });
      }
      return;
    }
    goToPage(action.type === 'jump-start' ? 0 : action.type === 'jump-end'
      ? stopsRef.current.length - 1 : pageRef.current + action.direction);
  }, [goToPage, handleCloseDetails, openProject, projects, revealItem]);

  // Initialize WebGL, Intersection/Visibility Pause, ResizeObserver, and On-Demand Animation Loop
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || typeof window === 'undefined') return;

    let isCancelled = false;
    let previousFrameMs = 0;

    if (isReducedMotion) stopIntro();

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

      const roundedX = Math.round(state.currentPosition * 100) / 100;
      if (listEl) {
        listEl.style.transform = `translate3d(${roundedX}px, 0px, 0px)`;
      }

      if (rendererRef.current) {
        rendererRef.current.render(state.speed, roundedX);
      }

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
        if (listRef.current) listRef.current.style.transform = `translate3d(${state.targetPosition}px,0,0)`;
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

            const initialOffset = Math.min(window.innerWidth * 0.15, 176);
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

        const validImages = imageRefs.current.filter(Boolean) as HTMLImageElement[];
        if (validImages.length > 0 && gpu.canUseStudioWebGL) {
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
          initEffects();
        }
      },
      { rootMargin: '400px 0px', threshold: 0 }
    );
    preloadObserver.observe(sectionEl);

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

      stopIntro();
      const stops = stopsRef.current;
      const nextTarget = sliderState.current.targetPosition - intent.delta * 1.5;
      sliderState.current.targetPosition = Math.max(-stops[stops.length - 1], Math.min(0, nextTarget));
      updatePage(nearestStudioStop(stops, sliderState.current.targetPosition));
      wakeLoop();
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        if (!sliderState.current.isInteracting) goToPage(pageRef.current);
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
  }, [goToPage, isReducedMotion, stopIntro, updatePage, updateTrackBoundsCache]);

  if (!projects.length) return null;
  const last = Math.min(projects.length, page + projects.length - pageCount + 1);
  const digits = (value: number) => String(value).padStart(2, '0');

  return (
    <section id="studio" ref={sectionRef} aria-label="Studio Showcase"
      data-revealed={isRevealed || isReducedMotion} onKeyDown={handleKeyDown}>
      <div className="studio-orrery" aria-hidden="true">
        <CelestialDial />
        <i className="studio-needle" style={{ transform: `rotate(${(page / Math.max(1, pageCount - 1) - .5) * 82}deg)` }} />
      </div>
      <header className="studio-head">
        <p className="studio-kicker"><span />Studio<span /></p>
        <h2>Selected <em>Works</em></h2>
      </header>
      <div className="studio-stage">
        <StudioArrows subject="group" previous={() => goToPage(page - 1)} next={() => goToPage(page + 1)}
          atStart={page === 0} atEnd={page === pageCount - 1} />
        <div
          ref={containerRef}
          role="region"
          aria-label="Studio carousel slider"
          aria-roledescription="carousel"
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
          data-cursor="drag"
          data-dragging={isHolding}
        >
          <ul ref={listRef} className="studio-track">
            {projects.map((item, index) => (
              <StudioItem
                key={item.id}
                ref={(el) => { itemRefs.current[index] = el; }}
                imageRef={(el) => { imageRefs.current[index] = el; }}
                project={item}
                eager={index < 2 || isRevealed}
                trackLight={!isReducedMotion && !hasCoarsePointer && !isHolding && currentActive < 0}
                index={index}
                onFocusItem={revealItem}
                onToggleActive={openProject}
              />
            ))}
          </ul>
        </div>
      </div>
      <div className="studio-foot">
        <div className="studio-range">
          <span role="status" aria-atomic="true" className="studio-counter">
            {digits(page + 1)}{last !== page + 1 && ` – ${digits(last)}`} <span>/ {digits(projects.length)}</span>
          </span>
          <p id="studio-hint">
            <span>Drag or use arrow keys</span>
            <span>Swipe to explore</span>
          </p>
        </div>
        <div className="studio-scale" role="group" aria-label="Project groups">
          {Array.from({ length: pageCount }, (_, index) => (
            <button key={index} type="button" aria-label={`Show from ${projects[index]?.title}`}
              aria-current={index === page ? 'true' : undefined} onClick={() => goToPage(index)}>
              <span aria-hidden="true" />
            </button>
          ))}
        </div>
        <StudioIndex projects={projects} onSelect={openProject} />
      </div>
      {projects[currentActive] && (
        <StudioDetails project={projects[currentActive]} index={currentActive} count={projects.length}
          language={language} onLanguage={setLanguage}
          onExplore={onExplore ? exploreSkill : undefined} restoreSkill={restoreSkill}
          onClose={handleCloseDetails} onSelect={openProject} />
      )}
    </section>
  );
});

StudioSection.displayName = 'StudioSection';
