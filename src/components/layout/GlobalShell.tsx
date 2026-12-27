import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  if (new URLSearchParams(window.location.search).get('autostart') === '1') return 'done';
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
      <ParticleBackground />
      {/* Reveal the art under the closing iris, but keep controls out of the tab order. */}
      <div className="w-full" data-opening={opening} inert={!done} style={{ display: awake ? 'block' : 'none' }}>
        {typeof children === 'function' ? children(awake, replay) : children}
      </div>
    </>
  );
};
