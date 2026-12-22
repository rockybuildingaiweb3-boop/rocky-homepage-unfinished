import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { AudioManager } from './audioManager';

function setup(t: TestContext) {
  const tab = { hidden: false };
  const saved = new Map<string, string>();
  let created = 0;
  let play = () => Promise.resolve();
  class Track {
    constructor() { ++created; }
    volume = 1;
    paused = true;
    currentTime = 0;
    duration = 304;
    ondurationchange?: () => void;
    play() {
      this.paused = false;
      this.ondurationchange?.();
      return play();
    }
    pause() { this.paused = true; }
  }
  const globals = {
    window: {},
    Audio: Track,
    document: tab,
    sessionStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    },
    requestAnimationFrame: (tick: FrameRequestCallback) => { tick(performance.now() + 1000); return 1; },
    cancelAnimationFrame: () => {},
  };
  for (const [key, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else Reflect.deleteProperty(globalThis, key);
    });
  }
  return {
    manager: new AudioManager(), tab, saved, created: () => created,
    onPlay(handler: () => Promise<void>) { play = handler; },
  };
}

test('silent visits and volume changes never request the track', t => {
  const { manager, saved, created } = setup(t);
  manager.init();
  manager.setVolume(300);
  assert.equal(saved.get('rb_music_volume'), '100');
  manager.setVolume(NaN);
  assert.equal(manager.getState().volume, 100);
  assert.equal(manager.getState().status, 'paused');
  assert.equal(created(), 0);
});

test('an obsolete play rejection cannot cancel a newer request', async t => {
  const { manager, onPlay, created } = setup(t);
  let rejectFirst: (reason: Error) => void;
  onPlay(() => new Promise<void>((_, reject) => { rejectFirst = reject; }));
  manager.toggleMute();
  assert.equal(manager.getState().status, 'loading');
  manager.toggleMute();
  onPlay(() => Promise.resolve());
  manager.toggleMute();
  rejectFirst(new Error('cancelled'));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(manager.getState().status, 'playing');
  assert.equal(created(), 1);
});

test('seek is bounded and only an active track resumes on return', async t => {
  const { manager, tab, saved } = setup(t);
  manager.toggleMute();
  await Promise.resolve();
  manager.seek(90);
  assert.equal(manager.getTime(), 90);
  manager.seek(500);
  assert.equal(manager.getTime(), 304);
  tab.hidden = true;
  manager.syncVisibility();
  assert.equal(manager.getState().status, 'paused');
  assert.equal(saved.get('rb_music_muted'), 'false');
  tab.hidden = false;
  manager.syncVisibility();
  await Promise.resolve();
  assert.equal(manager.getState().status, 'playing');
  manager.toggleMute();
  tab.hidden = true;
  manager.syncVisibility();
  tab.hidden = false;
  manager.syncVisibility();
  assert.equal(manager.getState().status, 'paused');
  assert.equal(saved.get('rb_music_muted'), 'true');
});

test('blocked session playback stays paused and a failed explicit play can be retried', async t => {
  const { manager, saved, onPlay } = setup(t);
  saved.set('rb_music_muted', 'false');
  saved.set('rb_music_volume', '27');
  onPlay(() => Promise.reject(new DOMException('blocked', 'NotAllowedError')));
  manager.init();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(manager.getState().status, 'paused');
  assert.equal(manager.getState().volume, 27);
  manager.toggleMute();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(manager.getState().status, 'error');
  onPlay(() => Promise.resolve());
  manager.toggleMute();
  await Promise.resolve();
  assert.equal(manager.getState().status, 'playing');
});
