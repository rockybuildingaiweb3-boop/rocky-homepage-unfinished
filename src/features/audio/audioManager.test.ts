import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { AudioManager } from './audioManager';
import { recordings } from './recordings';

function setup(t: TestContext) {
  const tab = { hidden: false };
  const saved = new Map<string, string>();
  let created = 0;
  let play = () => Promise.resolve();
  const tracks: Track[] = [];
  class Track {
    constructor(public src: string) { ++created; tracks.push(this); }
    removeAttribute() { this.src = ''; }
    load() {}
    loop = false;
    ended = false;
    onended?: () => void;
    onpause?: () => void;
    onwaiting?: () => void;
    onplaying?: () => void;
    volume = 1;
    paused = true;
    currentTime = 0;
    get duration() { return recordings.find(track => this.src.endsWith(track.file))?.seconds ?? 304; }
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
    manager: new AudioManager(), tab, saved, tracks, created: () => created,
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
  assert.equal(created(), 2);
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

test('cuing and restoring a paused piece need no media request', async t => {
  const { manager, saved, tracks, created } = setup(t);
  saved.set('rb_music_track', 'boat');
  saved.set('rb_music_repeat', 'true');
  manager.init();
  manager.seek(18);
  assert.equal(manager.getTime(), 18);
  assert.equal(manager.getState().index, 1);
  assert.equal(created(), 0);
  manager.toggleMute();
  await Promise.resolve();
  assert.equal(tracks[0].currentTime, 18);
  assert.equal(tracks[0].loop, true);
  assert.ok(tracks[0].src.endsWith('paper-boat.mp3'));
  manager.toggleRepeat();
  assert.equal(tracks[0].loop, false);
  assert.equal(saved.get('rb_music_repeat'), 'false');
});

test('a native end follows the list even if pause arrives before ended', async t => {
  const { manager, saved, tracks } = setup(t);
  manager.select(2);
  await Promise.resolve();
  tracks[0].ended = tracks[0].paused = true;
  tracks[0].onpause?.();
  tracks[0].onended?.();
  await Promise.resolve();
  assert.equal(manager.getState().index, 0);
  assert.equal(manager.getState().status, 'playing');
  assert.equal(saved.get('rb_music_track'), 'moon');
  assert.equal(tracks[0].src, '');
  manager.step(-1);
  await Promise.resolve();
  assert.equal(manager.getState().index, 2);
  manager.toggleRepeat();
  tracks[2].onended?.();
  assert.equal(manager.getState().index, 2);
  assert.equal(tracks.length, 3);
});

test('rapid changes cannot let an old promise, clock or end event steal playback', async t => {
  const { manager, onPlay, tracks } = setup(t);
  let reject!: (reason: Error) => void;
  onPlay(() => new Promise<void>((_, fail) => { reject = fail; }));
  manager.toggleMute();
  const stale = tracks[0].onended;
  manager.seek(180);
  onPlay(() => Promise.resolve());
  manager.step(1);
  manager.step(1);
  reject(new Error('cancelled'));
  stale?.();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(manager.getState().status, 'playing');
  assert.equal(manager.getState().index, 2);
  assert.equal(manager.getState().duration, 57);
  assert.equal(manager.getTime(), 0);
  assert.equal(tracks.filter(item => !item.paused).length, 1);
  manager.select(2);
  assert.equal(manager.getState().status, 'paused');
});

test('invalid saved IDs, invalid indexes and unavailable storage keep sound opt-in', t => {
  const { manager, saved, created } = setup(t);
  saved.set('rb_music_track', '../bad-path');
  manager.init();
  manager.select(-1);
  manager.select(0.5);
  assert.equal(manager.getState().index, 0);
  assert.equal(created(), 0);
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, get() { throw Error('private'); } });
  const other = new AudioManager();
  other.init();
  other.toggleRepeat();
  assert.equal(created(), 0);
  assert.equal(other.getState().repeatOne, true);
});

test('system interruption persists silence across visibility changes and reloads', async t => {
  const { manager, tab, tracks, saved } = setup(t);
  manager.toggleMute();
  await Promise.resolve();
  tracks[0].paused = true;
  tracks[0].onpause?.();
  assert.equal(saved.get('rb_music_muted'), 'true');
  tab.hidden = true;
  manager.syncVisibility();
  tab.hidden = false;
  manager.syncVisibility();
  new AudioManager().init();
  await Promise.resolve();
  assert.equal(tracks.length, 1);
  assert.equal(manager.getState().status, 'paused');
});

test('one bounded wait survives repeated stalls, detaches the stream and retries at the cue', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { manager, tracks, onPlay } = setup(t);
  onPlay(() => new Promise(() => {}));
  manager.seek(19);
  manager.toggleMute();
  t.mock.timers.tick(2999);
  assert.equal(manager.getState().slow, false);
  tracks[0].onwaiting?.();
  t.mock.timers.tick(1);
  assert.equal(manager.getState().slow, true);
  const late = tracks[0].onplaying;
  t.mock.timers.tick(12000);
  assert.equal(manager.getState().status, 'error');
  assert.equal(tracks[0].src, '');
  assert.equal(manager.getTime(), 19);
  onPlay(() => Promise.resolve());
  manager.toggleMute();
  await Promise.resolve();
  late?.();
  assert.equal(tracks[1].currentTime, 19);
  assert.equal(manager.getState().status, 'playing');
  tracks[1].onwaiting?.();
  t.mock.timers.tick(3100);
  tracks[1].onplaying?.();
  t.mock.timers.tick(16000);
  assert.equal(manager.getState().status, 'playing');
  assert.equal(manager.getState().slow, false);
});

test('cancel and change track clear both pending timers and release connections', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { manager, tracks, onPlay } = setup(t);
  onPlay(() => new Promise(() => {}));
  manager.toggleMute();
  t.mock.timers.tick(4000);
  manager.toggleMute();
  assert.equal(tracks[0].src, '');
  t.mock.timers.tick(16000);
  assert.equal(manager.getState().status, 'paused');
  assert.equal(manager.getState().slow, false);
  manager.toggleMute();
  onPlay(() => Promise.resolve());
  manager.step(1);
  await Promise.resolve();
  t.mock.timers.tick(20000);
  assert.equal(manager.getState().index, 1);
  assert.equal(manager.getState().status, 'playing');
});

test('the last side stops once, resets its cue and never restarts on visibility', async t => {
  const { manager, tracks, saved, tab } = setup(t);
  manager.toggleRepeat();
  manager.toggleStopAfter();
  assert.equal(tracks.length, 0);
  assert.equal(manager.getState().repeatOne, false);
  manager.select(1);
  await Promise.resolve();
  const current = tracks[0];
  assert.equal(current.loop, false);
  current.currentTime = current.duration;
  current.ended = current.paused = true;
  current.onpause?.();
  current.onended?.();
  tab.hidden = true;
  manager.syncVisibility();
  tab.hidden = false;
  manager.syncVisibility();
  assert.equal(saved.get('rb_music_muted'), 'true');
  assert.equal(manager.getState().stopAfter, false);
  assert.equal(manager.getState().status, 'paused');
  assert.equal(manager.getTime(), 0);
  assert.equal(tracks.length, 1);
  manager.toggleStopAfter();
  manager.toggleRepeat();
  assert.equal(manager.getState().stopAfter, false);
  assert.ok(current.loop);
});

test('a manual pause finishes when animation frames stall and survives leaving the tab', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { manager, tracks, tab } = setup(t);
  manager.toggleMute();
  await Promise.resolve();
  Object.defineProperty(globalThis, 'requestAnimationFrame', { value: () => 2, configurable: true });
  manager.toggleMute();
  assert.equal(manager.getState().status, 'paused');
  assert.ok(!tracks[0].paused);
  t.mock.timers.tick(360);
  assert.ok(tracks[0].paused);
  assert.equal(tracks[0].volume, 0);
  tab.hidden = true;
  manager.syncVisibility();
  tab.hidden = false;
  manager.syncVisibility();
  assert.equal(manager.getState().status, 'paused');
  assert.ok(tracks[0].paused);
});

test('resume and track change both cancel the old fade deadline', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { manager, tracks } = setup(t);
  manager.toggleMute();
  await Promise.resolve();
  Object.defineProperty(globalThis, 'requestAnimationFrame', { value: () => 2, configurable: true });
  manager.toggleMute();
  t.mock.timers.tick(100);
  manager.toggleMute();
  await Promise.resolve();
  t.mock.timers.tick(400);
  assert.ok(!tracks[0].paused);
  manager.toggleMute();
  manager.step(1);
  await Promise.resolve();
  t.mock.timers.tick(400);
  assert.ok(tracks[0].paused);
  assert.ok(!tracks[1].paused);
  assert.equal(manager.getState().status, 'playing');
});

test('no overlap with suspended animation frames and no background network on a new selection', async t => {
  const { manager, tracks, tab } = setup(t);
  manager.toggleMute();
  await Promise.resolve();
  assert.ok(tracks[0].volume > 0);
  Object.defineProperty(globalThis, 'requestAnimationFrame', { value: () => 2, configurable: true });
  manager.step(1);
  await Promise.resolve();
  assert.equal(tracks[0].src, '');
  assert.ok(tracks[0].paused);
  tab.hidden = true;
  manager.syncVisibility();
  manager.step(1);
  assert.equal(tracks.length, 2);
  assert.equal(manager.getState().index, 2);
  assert.ok(tracks.every(track => track.paused));
  tab.hidden = false;
  manager.syncVisibility();
  await Promise.resolve();
  assert.equal(tracks.length, 3);
  assert.equal(manager.getState().status, 'playing');
  assert.equal(tracks.filter(track => !track.paused).length, 1);
});

for (const track of recordings) {
  test(track.title + ' keeps a paused cue after an offline retry and a tab change', async t => {
    const { manager, tracks, tab, onPlay } = setup(t);
    const index = recordings.indexOf(track);
    onPlay(() => Promise.reject(new Error('offline')));
    manager.select(index);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(manager.getState().status, 'error');
    manager.seek(17);
    onPlay(() => Promise.resolve());
    manager.toggleMute();
    await Promise.resolve();
    assert.equal(tracks[1].currentTime, 17);
    assert.equal(manager.getState().index, index);
    manager.toggleMute();
    tab.hidden = true;
    manager.syncVisibility();
    tab.hidden = false;
    manager.syncVisibility();
    assert.equal(manager.getState().status, 'paused');
    assert.equal(manager.getTime(), 17);
  });
}

test('a new track clears a paused seek and ignores the outgoing clock during the fade', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { manager, tracks } = setup(t);
  manager.toggleMute();
  await Promise.resolve();
  Object.defineProperty(globalThis, 'requestAnimationFrame', { value: () => 2, configurable: true });
  manager.seek(210);
  manager.toggleMute();
  manager.step(1);
  await Promise.resolve();
  assert.equal(manager.getTime(), 0);
  assert.equal(manager.getState().duration, recordings[1].seconds);
  manager.seek(11);
  tracks[0].currentTime = 220;
  tracks[0].ondurationchange?.();
  t.mock.timers.tick(400);
  assert.equal(manager.getTime(), 11);
  assert.equal(manager.getState().index, 1);
  assert.equal(tracks[0].paused, true);
  assert.equal(tracks[1].paused, false);
});
