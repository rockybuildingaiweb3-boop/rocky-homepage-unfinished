import { useEffect, useSyncExternalStore } from 'react';
import { audioManager } from './audioManager';

export function useBackgroundMusic() {
  useEffect(() => {
    audioManager.init();
    document.addEventListener('visibilitychange', audioManager.syncVisibility);
    return () => document.removeEventListener('visibilitychange', audioManager.syncVisibility);
  }, []);

  return usePlayback();
}

// Panels subscribe to the same player. Only the mounted navigation owns
// the visibility listener and restores the session.
export function usePlayback() {
  const state = useSyncExternalStore(audioManager.subscribe, audioManager.getState);
  return {
    ...state,
    toggleMute: audioManager.toggleMute,
    setVolume: audioManager.setVolume,
    seek: audioManager.seek,
    select: audioManager.select,
    step: audioManager.step,
    toggleRepeat: audioManager.toggleRepeat,
    toggleStopAfter: audioManager.toggleStopAfter,
  };
}
