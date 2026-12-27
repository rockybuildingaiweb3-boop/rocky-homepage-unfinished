import { recordings } from './recordings';

const TRACK_KEY = 'rb_music_track';
const REPEAT_KEY = 'rb_music_repeat';
const SESSION_MUTE_KEY = 'rb_music_muted';
const SESSION_VOLUME_KEY = 'rb_music_volume';

type Listener = () => void;
export interface AudioState {
  status: 'paused' | 'loading' | 'playing' | 'error';
  slow: boolean;
  isMuted: boolean;
  volume: number;
  deviceVolume: boolean;
  duration: number;
  index: number;
  repeatOne: boolean;
}

function remember(key: string, value: string | boolean | number) {
  try {
    sessionStorage.setItem(key, String(value));
  } catch {
    // Private browsing may disable storage. Playback still works.
  }
}

export class AudioManager {
  private audio: HTMLAudioElement | null = null;
  private state: AudioState = { status: 'paused', slow: false, isMuted: true, volume: 35, deviceVolume: false, duration: 0, index: 0, repeatOne: false };
  private slowTimer?: ReturnType<typeof setTimeout>;
  private expiryTimer?: ReturnType<typeof setTimeout>;
  private cue: number | null = null;
  private retire: (() => void) | null = null;
  private initialized = false;
  private resumeOnReturn = false;
  private request = 0;
  private fadeFrame = 0;
  private listeners = new Set<Listener>();
  private clocks = new Set<Listener>();

  getState = () => this.state;
  getTime = () => this.cue ?? this.audio?.currentTime ?? 0;
  private notifyTime = () => this.clocks.forEach(notify => notify());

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
      const selected = sessionStorage.getItem(TRACK_KEY);
      const index = recordings.findIndex(track => track.id === selected);
      this.update({ index: Math.max(0, index), repeatOne: sessionStorage.getItem(REPEAT_KEY) === 'true' });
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

  private clearWait() {
    clearTimeout(this.slowTimer);
    clearTimeout(this.expiryTimer);
    this.slowTimer = this.expiryTimer = undefined;
  }

  // One deadline per uninterrupted wait. Repeated waiting events must
  // neither extend it nor supersede a newer track.
  private waitForPlayback() {
    if (this.expiryTimer !== undefined) return;
    this.update({ status: 'loading', slow: false, isMuted: false });
    this.slowTimer = setTimeout(() => this.update({ slow: true }), 3000);
    this.expiryTimer = setTimeout(() => this.fail(), 15000);
  }

  private interrupt() {
    this.resumeOnReturn = false;
    remember(SESSION_MUTE_KEY, true);
    this.pause(true);
  }

  private createAudio() {
    const audio = new Audio('/assets/audio/' + recordings[this.state.index].file);
    audio.loop = this.state.repeatOne;
    // Some mobile browsers reserve volume for the hardware buttons.
    try { audio.volume = 0; } catch { /* Check the effective value below. */ }
    this.update({ deviceVolume: audio.volume !== 0 });
    audio.ondurationchange = () => {
      if (audio !== this.audio) return;
      const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      this.update({ duration });
      if (duration && this.cue !== null) this.seek(this.cue);
    };
    audio.ontimeupdate = this.notifyTime;
    audio.onended = () => {
      if (audio === this.audio && !this.state.isMuted && !this.state.repeatOne) this.step(1);
    };
    audio.onwaiting = () => {
      if (audio === this.audio && !audio.paused && !this.state.isMuted) this.waitForPlayback();
    };
    audio.onplaying = () => { if (audio === this.audio) this.started(); };
    audio.onpause = () => {
      // The browser emits pause *before* ended when the track finishes.
      if (audio === this.audio && audio.paused && !audio.ended && !this.state.isMuted) this.interrupt();
    };
    audio.onerror = () => {
      if (audio === this.audio && audio.error && !this.state.isMuted) this.fail();
    };
    return audio;
  }

  // Start the next play() inside the click gesture. Keep at most one short
  // outgoing tail and release its network connection even on rapid skips.
  private release() {
    this.clearWait();
    this.retire?.();
    const old = this.audio;
    if (!old) return;
    this.audio = null;
    cancelAnimationFrame(this.fadeFrame);
    old.onended = old.onpause = old.onplaying = old.onerror = old.ondurationchange = old.onwaiting = old.ontimeupdate = null;
    let frame = 0;
    const finish = () => {
      cancelAnimationFrame(frame);
      old.pause();
      old.removeAttribute('src');
      old.load();
      this.retire = null;
    };
    if (this.state.deviceVolume || old.paused || !old.volume) return finish();
    this.retire = finish;
    const start = performance.now();
    const initial = old.volume;
    const tick = (now: number) => {
      const fraction = Math.max(0, (now - start) / 280);
      if (fraction >= 1) return finish();
      old.volume = initial * (1 - fraction) ** 2;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  select = (index: number) => {
    if (!Number.isInteger(index) || !recordings[index]) return;
    if (index === this.state.index) return this.toggleMute();
    ++this.request;
    this.release();
    this.cue = null;
    this.update({ index, duration: 0 });
    this.notifyTime();
    remember(TRACK_KEY, recordings[index].id);
    this.play();
  };

  step = (direction: 1 | -1) => {
    this.select((this.state.index + direction + recordings.length) % recordings.length);
  };

  toggleRepeat = () => {
    const repeatOne = !this.state.repeatOne;
    this.update({ repeatOne });
    remember(REPEAT_KEY, repeatOne);
    if (this.audio) this.audio.loop = repeatOne;
  };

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
    this.clearWait();
    this.update({ status: 'playing', slow: false });
    this.fadeTo(this.state.volume / 100, 850);
  }

  private play(restoring = false) {
    const id = ++this.request;
    cancelAnimationFrame(this.fadeFrame);
    const audio = this.audio ??= this.createAudio();
    if (audio.error) audio.load();
    this.waitForPlayback();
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
      if (restoring && error?.name === 'NotAllowedError') this.interrupt();
      else this.fail();
    });
  }

  private discardStream() {
    // Start the next request from a fresh resource, at the same cue.
    this.cue = this.getTime();
    this.release();
    this.update({ duration: 0 });
  }

  private fail() {
    this.interrupt();
    this.discardStream();
    this.update({ status: 'error' });
  }

  private pause(immediate: boolean) {
    this.clearWait();
    this.retire?.();
    if (!this.audio) return;
    ++this.request;
    cancelAnimationFrame(this.fadeFrame);
    const fade = !immediate && this.state.status === 'playing';
    if (!this.state.isMuted) this.update({ status: 'paused', slow: false, isMuted: true });
    if (fade) this.fadeTo(0, 320, () => this.audio?.pause());
    else {
      this.audio.pause();
      if (!this.state.deviceVolume) this.audio.volume = 0;
    }
  }

  toggleMute = () => {
    this.resumeOnReturn = false;
    if (this.state.isMuted) this.play();
    else {
      remember(SESSION_MUTE_KEY, true);
      const loading = this.state.status === 'loading';
      this.pause(false);
      if (loading) this.discardStream();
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
    if (!Number.isFinite(seconds)) return;
    const limit = this.state.duration || recordings[this.state.index].seconds;
    const time = Math.max(0, Math.min(limit, seconds));
    if (this.audio && this.state.duration) {
      this.cue = null;
      this.audio.currentTime = time;
    } else {
      this.cue = time;
    }
    this.notifyTime();
  };
}

export const audioManager = new AudioManager();
