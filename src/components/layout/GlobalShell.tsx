import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { chapterFromHash } from '../../data/site/chapters';
import { Loader } from './Loader';
import { ParticleBackground } from '../ui';
import { CursorDot } from '../../features/cursor';

type Opening = 'playing' | 'revealing' | 'done';
const SKIP_KEY = 'rb_skip_intro';

interface GlobalShellProps {
  progress: number;
  loadingDone: boolean;
  isMobile: boolean;
  onAwakenHero?: () => void;
  children: React.ReactNode | ((awake: boolean, replay: () => void) => React.ReactNode);
}

function initialOpening(): Opening {
  if (typeof window === 'undefined') return 'playing';
  if (chapterFromHash(window.location.hash)) return 'done';
  const query = new URLSearchParams(window.location.search);
  if (query.get('autostart') === '1' || document.getElementById('prelude')?.dataset.skip) return 'done';
  if (query.get('intro') === 'replay') return 'playing';
  try {
    return sessionStorage.getItem(SKIP_KEY) === '1' ? 'done' : 'playing';
  } catch {
    return 'playing';
  }
}

export const GlobalShell: React.FC<GlobalShellProps> = ({
  progress, loadingDone, isMobile, onAwakenHero, children,
}) => {
  const [opening, setOpening] = useState<Opening>(initialOpening);
  const awake = opening !== 'playing';
  const done = opening === 'done';
  const restoreFocus = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    // Only consume the invitation once. A refresh still respects this tab's preference.
    const url = new URL(location.href);
    if (url.searchParams.get('intro') === 'replay') {
      url.searchParams.delete('intro');
      try { history.replaceState(history.state, '', url); } catch { /* Embedded preview. */ }
    }
    const plate = document.getElementById('prelude');
    if (!plate) return;
    plate.dispatchEvent(new Event('handoff'));
    // Also catch a tap made between the initial render and this commit.
    if (plate.dataset.skip) {
      restoreFocus.current = document.getElementById('home');
      setOpening('done');
    } else if (plate.contains(document.activeElement)) {
      document.querySelector<HTMLElement>('.opening-skip')?.focus({ preventScroll: true });
    }
    plate.remove();
  }, []);

  useEffect(() => {
    if (awake) onAwakenHero?.();
  }, [awake, onAwakenHero]);

  useEffect(() => {
    if (done && restoreFocus.current) {
      restoreFocus.current.focus({ preventScroll: true });
      restoreFocus.current = null;
    }
  }, [done]);

  const replay = useCallback(() => {
    restoreFocus.current = document.getElementById('replay-intro');
    window.scrollTo({ top: 0, behavior: 'instant' });
    setOpening('playing');
  }, []);

  const finish = useCallback(() => {
    // A replay is a single viewing. It never opts this tab back into autoplay.
    try {
      sessionStorage.setItem(SKIP_KEY, '1');
    } catch {
      // Storage is optional. Never keep the garden locked.
    }
    restoreFocus.current ??= document.getElementById('home');
    setOpening('done');
  }, []);

  return (
    <>
      {done && <CursorDot isMobile={isMobile} />}
      {!done && (
        <Loader
          progress={progress}
          loadingDone={loadingDone}
          onAwakenHero={() => setOpening('revealing')}
          onFinish={finish}
        />
      )}
      <div className="cinematic-grain" aria-hidden="true" />
      <ParticleBackground curtain={!awake} />
      {/* Reveal the art under the closing iris, but keep controls out of the tab order. */}
      <div className="w-full" data-opening={opening} inert={!done} style={{ display: awake ? 'block' : 'none' }}>
        {typeof children === 'function' ? children(awake, replay) : children}
      </div>
    </>
  );
};
