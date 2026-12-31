import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import { memo, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { getReducedMotionPreference } from '../../hooks/useDeviceCapabilities';
import { GardenPendant } from './GardenPendant';
import './garden-light.css';

interface GardenLightProps {
  moonlit: boolean;
  onToggle?: () => void;
  onPrepare?: () => void;
}

export const GardenLightSwitch = memo(function GardenLightSwitch({ moonlit, onToggle, onPrepare }: GardenLightProps) {
  const [language] = useReadingLanguage();
  const zh = language === 'zh-CN';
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
    // A swipe, rotation or a second activation may skip the snapshot before
    // ready resolves. The update callback still runs for every activation.
    void transition.ready.catch(() => undefined);
    const release = () => {
      window.removeEventListener('scroll', skip);
      window.removeEventListener('resize', skip);
      pending.current = null;
      delete root.dataset.gardenShift;
      root.style.removeProperty('--iris-center');
      root.style.removeProperty('--iris-radius');
    };
    void transition.finished.then(release, release);
  }

  const dial = <GardenPendant moonlit={moonlit} />;

  if (!onToggle) return <span className="garden-keepsake garden-switch" aria-hidden="true">{dial}</span>;
  return (
    <button type="button" className="garden-keepsake garden-switch" onClick={e => changeLight(e.currentTarget)}
      onPointerEnter={onPrepare} onFocus={onPrepare}
      aria-label={zh ? '花园月色' : 'Moonlight in the garden'} aria-pressed={moonlit}
      title={zh ? (moonlit ? '回到日光下' : '欣赏月色') : moonlit ? 'Return to daylight' : 'See the garden by moonlight'}>
      {dial}
      <span className="garden-caption" aria-hidden="true">{zh ? (moonlit ? '日光' : '月色') : moonlit ? 'Daylight' : 'Moonlight'}</span>
    </button>
  );
});
