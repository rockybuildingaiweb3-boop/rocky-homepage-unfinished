const AUDIO_SRC = '/assets/audio/Clair_de_lune_(Claude_Debussy)_Suite_bergamasque.mp3';
const SESSION_MUTE_KEY = 'rb_music_muted';
const SESSION_VOLUME_KEY = 'rb_music_volume';

type Listener = () => void;
export interface AudioState {
  status: 'paused' | 'loading' | 'playing' | 'error';
  isMuted: boolean;
  volume: number;
  deviceVolume: boolean;
  duration: number;
}

function remember(key: string, value: boolean | number) {
  try {
    sessionStorage.setItem(key, String(value));
  } catch {
    // Private browsing may disable storage. Playback still works.
  }
}

export class AudioManager {
  private audio: HTMLAudioElement | null = null;
  private state: AudioState = { status: 'paused', isMuted: true, volume: 35, deviceVolume: false, duration: 0 };
  private initialized = false;
  private resumeOnReturn = false;
  private request = 0;
  private fadeFrame = 0;
  private listeners = new Set<Listener>();
  private clocks = new Set<Listener>();

  getState = () => this.state;
  getTime = () => this.audio?.currentTime ?? 0;

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  subscribeTime = (listener: Listener) => {
    this.clocks.add(listener);
    return () => { this.clocks.delete(listener); };
  };

  private update(patch: Partial<AudioState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach(listener => listener());
  }

  init() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;
    try {
      const saved = Number(sessionStorage.getItem(SESSION_VOLUME_KEY));
      if (saved >= 1 && saved <= 100) this.update({ volume: saved });
      this.resumeOnReturn = sessionStorage.getItem(SESSION_MUTE_KEY) === 'false';
    } catch {
      return;
    }
    this.syncVisibility();
  }

  syncVisibility = () => {
    if (document.hidden) {
      if (!this.state.isMuted) this.resumeOnReturn = true;
      this.pause(true);
    } else if (this.resumeOnReturn) {
      this.resumeOnReturn = false;
      this.play(true);
    }
  };

  private createAudio() {
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    // Some mobile browsers reserve volume for the hardware buttons.
    try { audio.volume = 0; } catch { /* Check the effective value below. */ }
    this.update({ deviceVolume: audio.volume !== 0 });
    audio.ondurationchange = () => {
      this.update({ duration: Number.isFinite(audio.duration) ? audio.duration : 0 });
    };
    audio.ontimeupdate = () => this.clocks.forEach(notify => notify());
    audio.onwaiting = () => {
      if (!this.state.isMuted) this.update({ status: 'loading' });
    };
    audio.onplaying = () => this.started();
    audio.onpause = () => {
      if (audio.paused && !this.state.isMuted) this.pause(true);
    };
    audio.onerror = () => {
      if (audio.error && !this.state.isMuted) this.fail();
    };
    return audio;
  }

  private fadeTo(target: number, duration: number, done?: () => void) {
    cancelAnimationFrame(this.fadeFrame);
    const audio = this.audio;
    if (!audio || this.state.deviceVolume || audio.volume === target) {
      done?.();
      return;
    }
    const start = performance.now();
    const initial = audio.volume;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      audio.volume = initial + (target - initial) * t * t * (3 - 2 * t);
      if (t < 1) this.fadeFrame = requestAnimationFrame(tick);
      else done?.();
    };
    this.fadeFrame = requestAnimationFrame(tick);
  }

  private started() {
    if (this.audio?.paused || this.state.status !== 'loading') return;
    this.update({ status: 'playing' });
    this.fadeTo(this.state.volume / 100, 850);
  }

  private play(restoring = false) {
    const id = ++this.request;
    cancelAnimationFrame(this.fadeFrame);
    const audio = this.audio ??= this.createAudio();
    if (audio.error) audio.load();
    this.update({ status: 'loading', isMuted: false });
    // A quick pause/retry can supersede play() before it settles.
    audio.play().then(() => {
      if (id !== this.request || audio.paused) return;
      // play() can also resolve during an interrupted fade-out, when
      // the element was never paused and no new playing event is fired.
      this.started();
      remember(SESSION_MUTE_KEY, false);
    }).catch(error => {
      if (id !== this.request) return;
      // A restored tab may require a fresh gesture on the music control.
      if (restoring && error?.name === 'NotAllowedError') this.pause(true);
      else this.fail();
    });
  }

  private fail() {
    this.pause(true);
    this.update({ status: 'error' });
    remember(SESSION_MUTE_KEY, true);
  }

  private pause(immediate: boolean) {
    if (!this.audio) return;
    ++this.request;
    cancelAnimationFrame(this.fadeFrame);
    const fade = !immediate && this.state.status === 'playing';
    if (!this.state.isMuted) this.update({ status: 'paused', isMuted: true });
    if (fade) this.fadeTo(0, 320, () => this.audio?.pause());
    else {
      this.audio.pause();
      if (!this.state.deviceVolume) this.audio.volume = 0;
    }
  }

  toggleMute = () => {
    if (this.state.isMuted) this.play();
    else {
      remember(SESSION_MUTE_KEY, true);
      this.pause(false);
    }
  };

  setVolume = (volume: number) => {
    if (!Number.isFinite(volume) || this.state.deviceVolume) return;
    volume = Math.max(1, Math.min(100, Math.round(volume)));
    this.update({ volume });
    remember(SESSION_VOLUME_KEY, volume);
    if (this.state.status === 'playing') this.fadeTo(volume / 100, 80);
  };

  seek = (seconds: number) => {
    if (!this.audio || !this.state.duration || !Number.isFinite(seconds)) return;
    this.audio.currentTime = Math.max(0, Math.min(this.state.duration, seconds));
    this.clocks.forEach(notify => notify());
  };
}

export const audioManager = new AudioManager();
