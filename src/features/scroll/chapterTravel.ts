import { getReducedMotionPreference } from '../../hooks/useDeviceCapabilities';

let crossing: ViewTransition | undefined;

// Adjacent chapters share a real horizon. For a long jump, turn directly to
// the destination instead of sending two or three galleries past the reader.
export function travelTo(element: HTMLElement, immediate = false) {
  crossing?.skipTransition();
  const inset = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  const top = Math.max(0, window.scrollY + element.getBoundingClientRect().top - inset);
  const delta = top - window.scrollY;
  const land = () => window.scrollTo({ top, behavior: 'instant' });
  if (immediate || getReducedMotionPreference()) return land();
  if (Math.abs(delta) < 1.55 * innerHeight) {
    window.scrollTo({ top, behavior: 'smooth' });
    return;
  }
  const root = document.documentElement;
  if (!document.startViewTransition || root.dataset.gardenShift) return land();

  root.dataset.crossing = delta > 0 ? 'forward' : 'back';
  const transition = document.startViewTransition(land);
  crossing = transition;
  const controller = new AbortController();
  const stop = () => transition.skipTransition();
  for (const type of ['pointerdown', 'wheel', 'touchstart', 'keydown']) {
    window.addEventListener(type, stop, { passive: true, signal: controller.signal });
  }
  // Skipping the animation rejects ready, but the navigation still commits.
  void transition.ready.catch(() => undefined);
  void transition.finished.finally(() => {
    controller.abort();
    if (crossing === transition) {
      delete root.dataset.crossing;
      crossing = undefined;
    }
  });
}
