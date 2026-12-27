import { useEffect, useRef } from 'react';
import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import './cursor.css';

export interface CursorDotProps {
  isMobile?: boolean;
  disabled?: boolean;
}

export type CursorMode = 'default' | 'pointer' | 'drag' | 'dragging' | 'view';

function modeFor(target: Element, pressed: boolean): CursorMode {
  if (target.closest('.studio-window')) {
    if (pressed) return 'dragging';
    return target.closest('.work-cover') ? 'view' : 'drag';
  }
  return target.closest('button,a,[role="button"],.clickable') ? 'pointer' : 'default';
}

// The native pointer is always the exact hit point. Only the engraved dial
// and its two pinpricks of light follow with inertia.
export function CursorDot({ isMobile = false, disabled = false }: CursorDotProps) {
  const [language] = useReadingLanguage();
  const cursor = useRef<HTMLDivElement>(null);
  const off = isMobile || disabled;
  useEffect(() => {
    const root = cursor.current;
    if (off || !root) return;
    const enabled = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) and (forced-colors:none)');
    const rings = Array.from(root.children, child => ({ node: child as HTMLElement, x: 0, y: 0 }));
    let x = 0, y = 0, frame = 0, last = 0;
    function hide() {
      cancelAnimationFrame(frame);
      frame = last = 0;
      root!.hidden = true;
    }
    function paint(time: number) {
      const elapsed = last ? Math.min(64, time - last) : 16;
      last = time;
      let moving = false;
      for (const [i, layer] of rings.entries()) {
        const ease = 1 - Math.exp(-elapsed / (i ? 38 + 32 * i : 34));
        layer.x += (x - layer.x) * ease;
        layer.y += (y - layer.y) * ease;
        const distance = Math.hypot(x - layer.x, y - layer.y);
        if (distance > .2) moving = true;
        else { layer.x = x; layer.y = y; }
        layer.node.style.transform = 'translate3d(' + layer.x + 'px,' + layer.y + 'px,0)';
        if (i) layer.node.style.opacity = String(Math.min(.85, distance / 64));
      }
      frame = moving ? requestAnimationFrame(paint) : 0;
    }
    const place = (event: PointerEvent) => {
      const target = event.target;
      if (!enabled.matches || event.pointerType !== 'mouse' || !(target instanceof Element) ||
          target.closest('dialog,input,textarea,select,[contenteditable=true],.endpaper,.contact-index,.loupe-plane')) {
        if (!root.hidden) hide();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      const mode = modeFor(target, Boolean(event.buttons & 1));
      if (root.dataset.mode !== mode) root.dataset.mode = mode;
      if (root.hidden) {
        rings.forEach(layer => { layer.x = x; layer.y = y; });
        root.hidden = false;
      }
      if (!frame) { last = 0; frame = requestAnimationFrame(paint); }
    };
    const abort = new AbortController();
    const options = { passive: true, signal: abort.signal };
    window.addEventListener('pointermove', place, options);
    window.addEventListener('pointerdown', place, options);
    window.addEventListener('pointerup', place, options);
    window.addEventListener('blur', hide, options);
    window.addEventListener('scroll', hide, options);
    document.addEventListener('pointerleave', hide, options);
    document.addEventListener('visibilitychange', hide, options);
    enabled.addEventListener('change', hide, options);
    return () => { abort.abort(); hide(); };
  }, [off]);
  if (off) return null;
  const zh = language === 'zh-CN';
  return (
    <div className="pointer-rose" ref={cursor} data-cursor-layer="compass" hidden aria-hidden="true">
      <div>
        <svg viewBox="-24 -24 48 48" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.15">
          <circle r="16" strokeOpacity=".58" />
          <circle r="20" strokeDasharray="1 6.85" />
          <path d="M-22 0H-14M14 0H22M0 14V22" />
          <path d="M0-24Q0-17 5-16Q0-15 0-9Q0-15-5-16Q0-17 0-24" fill="currentColor" stroke="none" />
        </svg>
        <span className="pointer-caption">
          <span>{zh ? '查看' : 'View'} ↗</span>
          <span>↔ {zh ? '拖动' : 'Drag'}</span>
        </span>
      </div>
      <i /><i />
    </div>
  );
}
