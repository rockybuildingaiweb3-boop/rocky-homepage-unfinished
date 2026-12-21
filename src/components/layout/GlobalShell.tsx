import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  if (new URLSearchParams(window.location.search).get('autostart') === '1') return 'done';
  try {
    return sessionStorage.getItem(SKIP_KEY) === '1' ? 'done' : 'playing';
  } catch {
    return 'playing';
  }
}

function rememberSkip(skip: boolean) {
  try {
    if (skip) sessionStorage.setItem(SKIP_KEY, '1');
    else sessionStorage.removeItem(SKIP_KEY);
  } catch {
    // The controls still work when storage is unavailable.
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
    rememberSkip(false);
    restoreFocus.current = document.getElementById('replay-intro');
    window.scrollTo({ top: 0, behavior: 'instant' });
    setOpening('playing');
  }, []);

  const finish = useCallback((skipped = false) => {
    if (skipped) rememberSkip(true);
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
