import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { recordings, type Recording } from '../../features/audio/recordings';
import type { useBackgroundMusic } from '../../features/audio';
import './music.css';

type Music = ReturnType<typeof useBackgroundMusic>;

export const musicAction = {
  paused: 'Play', loading: 'Cancel', playing: 'Pause', error: 'Retry',
};
export const actionZh = { paused: '播放', loading: '取消', playing: '暂停', error: '重试' };
const statusZh = { paused: '已暂停', loading: '正在加载', playing: '正在播放', error: '暂时无法播放' };
export function musicLabel(status: Music['status'], zh: boolean) {
  return zh ? actionZh[status] + '音乐' : musicAction[status] + ' music';
}
const captions = {
  paused: 'Paused', loading: 'Loading', playing: 'Now playing', error: 'Unable to play',
};

export function playbackStatus(music: Music, zh: boolean) {
  if (music.slow) return zh ? '缓冲中 · 可取消' : 'Buffering · Cancel';
  return zh ? statusZh[music.status] : captions[music.status];
}

export function titleFor(track: Recording, zh: boolean) {
  return zh ? track.zh : track.title;
}

type RoomView = typeof import('./ListeningRoom')['default'];
const loadRoom = () => import('./ListeningRoom');
// Intent only loads the controls. Artwork and audio still require user action.
const prepareRoom = () => { void loadRoom().catch(() => {}); };

class RoomBoundary extends Component<{ children: ReactNode; unavailable: boolean; zh: boolean; close: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed || this.props.unavailable
      ? <button className="room-unavailable" type="button" onClick={this.props.close}>
        {this.props.zh ? '听音室未加载，刷新后重试。关闭' : 'Player unavailable. Reload to retry. Close'}
      </button>
      : this.props.children;
  }
}

export function RoomButton({ reading = false }: { reading?: boolean }) {
  const [open, setOpen] = useState(false);
  const [Room, setRoom] = useState<RoomView | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const control = useRef<HTMLButtonElement>(null);
  const [lang] = useReadingLanguage();
  const zh = lang === 'zh-CN';
  const label = zh ? '听音室' : 'Listening room';
  function close() {
    setOpen(false);
  }
  // Commit as soon as the module arrives. A pending open may be cancelled
  // before the native dialog exists, including from inside a journal.
  useEffect(() => {
    if (!open || Room) return;
    let current = true;
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    }
    window.addEventListener('keydown', escape, true);
    loadRoom().then(
      module => { if (current) setRoom(() => module.default); },
      () => { if (current) setUnavailable(true); },
    );
    return () => {
      current = false;
      window.removeEventListener('keydown', escape, true);
    };
  }, [open, Room]);

  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    if (wasOpen.current && !open) control.current?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);
  return (
    <>
      <button type="button" ref={control} className={reading ? 'room-book' : 'music-disclosure'}
        onPointerEnter={prepareRoom} onPointerDown={prepareRoom} onFocus={prepareRoom}
        aria-label={label} aria-haspopup="dialog" title={label} aria-expanded={open} onClick={() => { setUnavailable(false); setOpen(value => !value); }}>
        {reading ? <>
          <svg width="25" height="25" viewBox="-14 -14 28 28" stroke="currentColor" fill="none" aria-hidden="true">
            <circle r="12" /><circle r="9" strokeDasharray="8 5 10 6" /><circle r="5.5" />
            <circle r="1.5" fill="currentColor" />
          </svg>
          <span>{label}</span>
        </> : <svg width="12" height="7" viewBox="0 0 12 7" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M1 1L6 6L11 1" />
        </svg>}
      </button>
      {open && <RoomBoundary close={close} zh={zh} unavailable={unavailable}>
        {Room ? <Room close={close} /> :
          <span className="room-pending" role="status">{zh ? '载入中' : 'Opening…'}</span>}
      </RoomBoundary>}
    </>
  );
}

interface ControlProps {
  music: Music;
  light: boolean;
  available: boolean;
}

export function MusicControl({ music, light, available }: ControlProps) {
  const [language] = useReadingLanguage();
  const zh = language === 'zh-CN';
  const piece = titleFor(recordings[music.index], zh);
  const action = zh ? actionZh[music.status] + '背景音乐《' + piece + '》' : `${musicAction[music.status]} background music (${piece})`;

  return (
    <div className="music" data-light={light} data-status={music.status} inert={!available}>
      <button type="button" className="music-toggle" onClick={music.toggleMute} aria-label={action} title={action}>
        <span className="music-bars" aria-hidden="true"><i /><i /><i /><i /><i /></span>
        <span>{music.status === 'error' ? (zh ? '重试' : 'Retry') : (zh ? '音乐' : 'Audio')}</span>
      </button>
      <span className="sr-only" role="status">{playbackStatus(music, zh)} · {piece}</span>
      {available && <RoomButton />}
    </div>
  );
}
