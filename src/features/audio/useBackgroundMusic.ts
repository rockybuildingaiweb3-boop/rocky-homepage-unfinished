import { useEffect, useSyncExternalStore } from 'react';
import { audioManager } from './audioManager';

export function useBackgroundMusic() {
  const state = useSyncExternalStore(audioManager.subscribe, audioManager.getState);

  useEffect(() => {
    audioManager.init();
    document.addEventListener('visibilitychange', audioManager.syncVisibility);
    return () => document.removeEventListener('visibilitychange', audioManager.syncVisibility);
  }, []);

  return {
    ...state,
    toggleMute: audioManager.toggleMute,
    setVolume: audioManager.setVolume,
    seek: audioManager.seek,
    select: audioManager.select,
    step: audioManager.step,
    toggleRepeat: audioManager.toggleRepeat,
  };
}
