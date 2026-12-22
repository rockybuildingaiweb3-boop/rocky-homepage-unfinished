import { memo, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { getReducedMotionPreference } from '../../hooks/useDeviceCapabilities';
import { Crescent } from '../ceremony/MoonlitSky';
import './garden-light.css';

interface GardenLightProps {
  moonlit: boolean;
  onToggle?: () => void;
}

export const GardenLightSwitch = memo(function GardenLightSwitch({ moonlit, onToggle }: GardenLightProps) {
  const pending = useRef<ViewTransition | null>(null);
  useEffect(() => () => pending.current?.skipTransition(), []);

  function changeLight(button: HTMLButtonElement) {
    if (!onToggle) return;
    if (pending.current || getReducedMotionPreference() || !document.startViewTransition) {
      pending.current?.skipTransition();
      onToggle();
      return;
    }

    // The reveal starts at the actual moon, even on a partially scrolled page.
    const { left, top, width, height } = button.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = document.documentElement;
    root.style.setProperty('--iris-center', `${x}px ${y}px`);
    root.style.setProperty('--iris-radius', `${Math.ceil(radius)}px`);
    root.dataset.gardenShift = moonlit ? 'dawn' : 'dusk';
    const transition = document.startViewTransition(() => flushSync(onToggle));
    pending.current = transition;

    // Don't hold a still image over the page when the visitor starts scrolling.
    const skip = () => transition.skipTransition();
    window.addEventListener('scroll', skip, { passive: true });
    window.addEventListener('resize', skip);
    void transition.finished.finally(() => {
      window.removeEventListener('scroll', skip);
      window.removeEventListener('resize', skip);
      pending.current = null;
      delete root.dataset.gardenShift;
      root.style.removeProperty('--iris-center');
      root.style.removeProperty('--iris-radius');
    });
  }

  const dial = (
    <svg viewBox="-96 -96 192 192" className="garden-luminary" fill="none" stroke="currentColor" aria-hidden="true">
      <g className="luminary-orbit">
        <ellipse rx="98" ry="28" transform="rotate(-27)" strokeWidth="1.1" />
        <circle cx="87" cy="-44" r="3" fill="currentColor" />
        <circle cx="-73" cy="50" r="2" fill="currentColor" />
      </g>
      <circle r="53" />
      <circle r="59" strokeDasharray=".35 .65" pathLength="60" strokeWidth="4" />
      <circle r="59" strokeDasharray=".045 .955" pathLength="12" strokeWidth="11" />
      {moonlit ? (
        <g className="luminary-sun">
          <circle r="24" fill="#fff4cc" />
          <circle r="34" pathLength="32" strokeDasharray=".26 .74" strokeWidth="12" />
          <circle r="37" pathLength="8" strokeDasharray=".08 .92" strokeWidth="20" />
        </g>
      ) : <Crescent />}
    </svg>
  );

  if (!onToggle) return <span className="garden-keepsake garden-switch" aria-hidden="true">{dial}</span>;
  return (
    <button type="button" className="garden-keepsake garden-switch" onClick={e => changeLight(e.currentTarget)}
      aria-label="Moonlight in the garden" aria-pressed={moonlit}
      title={moonlit ? 'Return to daylight' : 'See the garden by moonlight'}>
      {dial}
      <span className="garden-caption" aria-hidden="true">{moonlit ? 'Daylight' : 'Moonlight'}</span>
    </button>
  );
});
