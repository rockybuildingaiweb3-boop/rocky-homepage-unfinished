export interface StudioLoopStatusInput {
  isInViewport: boolean;
  isPageVisible: boolean;
  isReducedMotion: boolean;
  isIntroPlaying: boolean;
  currentPosition: number;
  targetPosition: number;
  speed: number;
  transitionUntilMs: number;
  nowMs: number;
  positionEpsilon?: number;
  speedEpsilon?: number;
}

/**
 * Determines whether the Studio RAF + WebGL loop must continue running on the next frame.
 * Stops completely when off-screen, tab-hidden, or settled in an idle state.
 */
export function shouldStudioLoopContinue({
  isInViewport,
  isPageVisible,
  isReducedMotion,
  isIntroPlaying,
  currentPosition,
  targetPosition,
  speed,
  transitionUntilMs,
  nowMs,
  positionEpsilon = 0.05,
  speedEpsilon = 0.05,
}: StudioLoopStatusInput): boolean {
  if (!isInViewport || !isPageVisible || isReducedMotion) {
    return false;
  }

  if (isIntroPlaying) {
    return true;
  }

  if (nowMs < transitionUntilMs) {
    return true;
  }

  const positionDelta = Math.abs(currentPosition - targetPosition);
  const absSpeed = Math.abs(speed);

  return positionDelta > positionEpsilon || absSpeed > speedEpsilon;
}

/**
 * Computes Three.js horizontal center offset from cached zero-translate baseLeft
 * and current track translation without calling getBoundingClientRect().
 */
export function computeMeshCenterOffsetX(
  cachedBaseLeft: number,
  currentTrackX: number,
  cachedWidth: number,
  viewportWidth: number
): number {
  const effectiveLeft = cachedBaseLeft + currentTrackX;
  return effectiveLeft - viewportWidth / 2 + cachedWidth / 2;
}

export type StudioWheelIntent =
  | { mode: 'horizontal'; delta: number; shouldPreventDefault: true }
  | { mode: 'vertical-passthrough'; delta: 0; shouldPreventDefault: false };

export interface StudioWheelInput {
  deltaX: number;
  deltaY: number;
  shiftKey: boolean;
  noiseThreshold?: number;
}

/**
 * Separates genuine horizontal Studio panning (trackpad horizontal swipe or Shift+Wheel)
 * from normal vertical mouse-wheel scrolling so regular wheel input never triggers
 * simultaneous page scroll and horizontal slider movement.
 */
export function resolveStudioWheelIntent({
  deltaX,
  deltaY,
  shiftKey,
  noiseThreshold = 2,
}: StudioWheelInput): StudioWheelIntent {
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);

  if (shiftKey) {
    const primaryDelta = absY >= absX ? deltaY : deltaX;
    if (Math.abs(primaryDelta) > noiseThreshold) {
      return { mode: 'horizontal', delta: primaryDelta, shouldPreventDefault: true };
    }
    return { mode: 'vertical-passthrough', delta: 0, shouldPreventDefault: false };
  }

  // Trackpad horizontal swipe: horizontal component strictly dominates vertical scroll
  if (absX > absY * 1.05 && absX > noiseThreshold) {
    return { mode: 'horizontal', delta: deltaX, shouldPreventDefault: true };
  }

  return { mode: 'vertical-passthrough', delta: 0, shouldPreventDefault: false };
}

export type TouchAxisLock = 'none' | 'x' | 'y';

/**
 * Locks touch gesture axis once displacement passes a small deadzone so vertical
 * scrolling on mobile never accidentally drags the horizontal Studio carousel.
 */
export function resolveStudioTouchAxis(
  dx: number,
  dy: number,
  deadzonePx = 6
): TouchAxisLock {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (Math.max(absX, absY) < deadzonePx) {
    return 'none';
  }
  return absX > absY * 1.1 ? 'x' : 'y';
}

export interface StudioKeyboardStepInput {
  key: string;
  currentActive: number;
  projectCount: number;
}

export type StudioKeyboardAction =
  | { type: 'none' }
  | { type: 'close-details' }
  | { type: 'select-project'; nextIndex: number }
  | { type: 'step-track'; direction: -1 | 1 }
  | { type: 'jump-start' }
  | { type: 'jump-end' };

/**
 * Resolves accessible keyboard navigation across the Studio carousel and details modal.
 */
export function resolveStudioKeyboardAction({
  key,
  currentActive,
  projectCount,
}: StudioKeyboardStepInput): StudioKeyboardAction {
  if (projectCount <= 0) return { type: 'none' };

  if (currentActive >= 0) {
    if (key === 'Escape') {
      return { type: 'close-details' };
    }
    if (key === 'ArrowRight') {
      return {
        type: 'select-project',
        nextIndex: Math.min(projectCount - 1, currentActive + 1),
      };
    }
    if (key === 'ArrowLeft') {
      return {
        type: 'select-project',
        nextIndex: Math.max(0, currentActive - 1),
      };
    }
    return { type: 'none' };
  }

  if (key === 'ArrowRight') {
    return { type: 'step-track', direction: 1 };
  }
  if (key === 'ArrowLeft') {
    return { type: 'step-track', direction: -1 };
  }
  if (key === 'Home') {
    return { type: 'jump-start' };
  }
  if (key === 'End') {
    return { type: 'jump-end' };
  }

  return { type: 'none' };
}

/**
 * Computes the next clamped horizontal track target position (in px, negative = scrolled right)
 * for keyboard ArrowLeft / ArrowRight navigation from current track offset and card snap points.
 */
export function computeNextStudioSnapTarget(
  snapOffsets: readonly number[],
  currentTargetPosition: number,
  direction: -1 | 1,
  endPoint: number,
  tolerancePx = 12
): number {
  const safeEnd = Math.max(0, endPoint);
  const clamp = (val: number) => {
    const clamped = Math.max(-safeEnd, Math.min(0, val));
    return clamped === 0 ? 0 : clamped;
  };

  if (snapOffsets.length === 0) {
    const fallbackStep = Math.max(240, safeEnd / 4);
    return clamp(currentTargetPosition - direction * fallbackStep);
  }

  const normalizedTargets = snapOffsets
    .map((offset) => clamp(-Math.max(0, offset)))
    .filter((v, idx, arr) => idx === 0 || Math.abs(v - arr[idx - 1]) > 4);

  if (direction === 1) {
    // Move forward (target becomes more negative)
    const next = normalizedTargets.find((t) => t < currentTargetPosition - tolerancePx);
    return next !== undefined ? next : -safeEnd;
  }

  // Move backward toward 0 (target becomes less negative)
  for (let i = normalizedTargets.length - 1; i >= 0; i -= 1) {
    if (normalizedTargets[i] > currentTargetPosition + tolerancePx) {
      return normalizedTargets[i];
    }
  }
  return 0;
}


/** Measured left edges become distinct stops up to the final full view. */
export function studioTrackStops(offsets: readonly number[], travel: number): number[] {
  const end = Math.max(0, travel);
  const stops = [0];
  for (const left of offsets) {
    const offset = Math.min(end, left - offsets[0]);
    if (offset - stops[stops.length - 1] > 2) stops.push(offset);
  }
  return stops;
}

export function nearestStudioStop(stops: readonly number[], position: number): number {
  let closest = 0;
  for (let i = 1; i < stops.length; i++) {
    if (Math.abs(stops[i] + position) < Math.abs(stops[closest] + position)) closest = i;
  }
  return closest;
}

/** Keep visible cards in place, revealing a hidden card with the smallest step. */
export function studioPageForItem(index: number, page: number, count: number, pages: number): number {
  const visible = Math.max(1, count - pages + 1);
  return Math.max(0, Math.min(pages - 1, index, Math.max(page, index - visible + 1)));
}

/** Preserve the 60 Hz easing curve when a frame is delayed or the display is faster. */
export function advanceStudioTrack(position: number, target: number, elapsedMs: number): number {
  const remaining = Math.pow(0.9, Math.max(0, elapsedMs) * 60 / 1000);
  return target + (position - target) * remaining;
}

// Pointer velocity is positive to the left, track displacement to the right.
// A cubic Hermite segment with slopes in [0, 3] and 0 cannot overshoot.
export function releaseSlope(travel: number, velocity: number, duration: number) {
  if (Math.abs(travel) < 1) return 0;
  return Math.max(0, Math.min(2.4, -velocity * duration / travel));
}

export function galleryGlide(elapsedMs: number, duration = 760, slope = 0): number {
  const t = Math.max(0, Math.min(1, elapsedMs / duration));
  return t * t * (3 - 2 * t) + slope * t * (1 - t) ** 2;
}

/** A full revolution lands on the same five DOM buttons, without clones. */
export function galleryIndex(index: number, count: number) {
  return count < 2 ? 0 : ((index % count) + count) % count;
}

/** Only the visible print and a single neighbour can start new transfers.
 * A deliberate pull wins over speculation, including at the circular seam. */
export function nextPrint(page: number, count: number, settled: boolean, intent?: number, saveData = false) {
  if (count < 2) return;
  if (intent !== undefined && intent !== page) return galleryIndex(intent, count);
  if (settled && !saveData) return galleryIndex(page + 1, count);
}

export function galleryTarget(index: number, position: number, pitch: number, count: number) {
  if (!pitch || count < 2) return 0;
  const turn = count * pitch;
  return -index * pitch + Math.round((position + index * pitch) / turn) * turn;
}

// Arrows accumulate signed travel. Only direct selections take the shortest route.
export function galleryStep(target: number, pitch: number, direction: number) {
  return pitch > 0 ? -(Math.round(-target / pitch) + direction) * pitch : 0;
}

// A small pull can be a deliberate preview. Commit a short throw only if the
// pointer is still travelling in the same direction when it leaves the glass.
export function galleryRelease(start: number, stop: number, pull: number, velocity: number) {
  const flick = start === stop && Math.abs(pull) > 48 && velocity * Math.sign(pull) > .35;
  return flick ? stop + Math.sign(pull) : stop;
}

export function galleryExposure(position: number, pitch: number, count: number) {
  const step = -position / Math.max(1, pitch);
  const fraction = step - Math.floor(step);
  return {
    index: galleryIndex(Math.round(step), count),
    bearing: step * 360 / Math.max(1, count),
    seam: .5 + (.5 - fraction) * 1.26,
    glow: Math.sin(Math.PI * fraction) ** 2,
  };
}

/** A diagonal reveal passes through both works in stage coordinates. Convert
 * its position back into each moving print's frame so the two halves meet.
 * At 115 degrees the horizontal part of the square gradient spans 68.2%. */
export function galleryPose(index: number, position: number, pitch: number, count: number) {
  const offset = position - galleryTarget(index, position, pitch, count);
  const t = Math.min(Math.abs(offset) / Math.max(1, pitch), 1);
  const focus = 1 - t * t * (3 - 2 * t);
  // Keep both centres close to the moving gold line. A wider parallax
  // exposes the transparent margins precisely when the works share the light.
  // Ease into the focal plane even on a direct drag. Near a whole bay,
  // crossing the centre must not produce a sudden reversal of zoom.
  const depth = 1 - focus;
  const scale = 1 - .15 * depth;
  const drift = .064 * depth;
  const x = Math.sign(offset) * drift * pitch;
  const cut = .5 + ((t - .5) * 1.26 - .682 * drift) / scale;
  return { x, focus, cut, scale, opacity: t < 1 ? .92 + .08 * focus : 0 };
}
export type GalleryPose = ReturnType<typeof galleryPose>;
