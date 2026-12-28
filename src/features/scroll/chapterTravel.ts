import { getReducedMotionPreference } from '../../hooks/useDeviceCapabilities';

let cancelTravel: (() => void) | undefined;

// A subsequent gesture owns the page, even during the brief glint on the
// garden button or while the browser captures a view transition.
export function untilInterrupted(cancel: () => void) {
  const controller = new AbortController();
  const stop = (event: Event) => {
    if (event instanceof KeyboardEvent && ['Control', 'Shift', 'Alt', 'Meta'].includes(event.key)) return;
    controller.abort();
    cancel();
  };
  for (const type of ['pointerdown', 'wheel', 'touchstart', 'keydown']) {
    window.addEventListener(type, stop, { passive: true, signal: controller.signal });
  }
  return () => controller.abort();
}

// Adjacent chapters share a real horizon. For a long jump, turn directly to
// the destination instead of sending two or three galleries past the reader.
export function travelTo(element: HTMLElement, immediate = false) {
  cancelTravel?.();
  const inset = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  const top = Math.max(0, window.scrollY + element.getBoundingClientRect().top - inset);
  const delta = top - window.scrollY;
  const land = () => window.scrollTo({ top, behavior: 'instant' });
  if (immediate || getReducedMotionPreference() || Math.abs(delta) < 2) return land();

  if (Math.abs(delta) < 1.55 * innerHeight) {
    const finish = () => {
      remove();
      clearTimeout(timer);
      window.removeEventListener('scrollend', finish);
      if (cancelTravel === stop) cancelTravel = undefined;
    };
    const stop = () => {
      finish();
      window.scrollTo({ top: window.scrollY, behavior: 'instant' });
    };
    const remove = untilInterrupted(stop);
    const timer = window.setTimeout(finish, 1800);
    cancelTravel = stop;
    window.addEventListener('scrollend', finish, { once: true });
    window.scrollTo({ top, behavior: 'smooth' });
    return;
  }
  const root = document.documentElement;
  if (!document.startViewTransition || root.dataset.gardenShift) return land();

  let cancelled = false;
  root.dataset.crossing = delta > 0 ? 'forward' : 'back';
  const transition = document.startViewTransition(() => {
    // skipTransition still invokes the update callback, even after a new jump.
    if (!cancelled) land();
  });
  const finish = () => {
    remove();
    if (cancelTravel === stop) {
      delete root.dataset.crossing;
      cancelTravel = undefined;
    }
  };
  const stop = () => {
    cancelled = true;
    transition.skipTransition();
    finish();
  };
  const remove = untilInterrupted(stop);
  cancelTravel = stop;
  void transition.ready.catch(() => undefined);
  void transition.finished.then(finish, finish);
}
