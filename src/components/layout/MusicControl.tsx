import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import { useEffect, useRef, useState } from 'react';
import { audioManager, type useBackgroundMusic } from '../../features/audio';
import './music.css';

type Music = ReturnType<typeof useBackgroundMusic>;

const musicAction = {
  paused: 'Play', loading: 'Cancel', playing: 'Pause', error: 'Retry',
};
const actionZh = { paused: '播放', loading: '取消', playing: '暂停', error: '重试' };
const statusZh = { paused: '已暂停', loading: '正在加载', playing: '正在播放', error: '暂时无法播放' };
export function musicLabel(status: Music['status'], zh: boolean) {
  return zh ? actionZh[status] + '音乐' : musicAction[status] + ' music';
}
const captions = {
  paused: 'Paused', loading: 'Loading', playing: 'Now playing', error: 'Unable to play',
};

// RMS of the bundled recording in 68 equal windows, normalized to a 32px
// staff. Previewing the score never fetches the 4.6 MiB audio file.
const score = [
  5,8,9,8,9,6,7,11,13,16,12,19,9,15,13,17,21,29,32,29,9,9,16,18,18,15,17,12,9,12,11,12,11,12,
  16,19,21,13,20,24,20,11,10,8,8,6,8,9,7,10,11,14,11,12,13,18,14,10,18,9,10,10,8,8,6,7,5,4,
].map((h, i) => `M${i * 4 + 2} ${17 - h / 2}v${h}`).join('');

function timecode(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

// Keep timeupdate local to the open player, away from the navigation tree.
function Track({ duration, seek }: Pick<Music, 'duration' | 'seek'>) {
  const [language] = useReadingLanguage();
  const zh = language === 'zh-CN';
  const [elapsed, setElapsed] = useState(audioManager.getTime);
  useEffect(() => audioManager.subscribeTime(() => setElapsed(audioManager.getTime())), []);
  const position = duration ? Math.min(1, elapsed / duration) : 0;
  return (
    <div className="music-track">
      <div className="music-score">
        <svg viewBox="0 0 272 34" preserveAspectRatio="none" aria-hidden="true">
          <linearGradient id="music-ink">
            <stop offset={position} stopColor="#ffdfa1" />
            <stop offset={position} stopColor="#a39ab7" />
          </linearGradient>
          <path d={score} stroke="url(#music-ink)" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <i aria-hidden="true" style={{ left: `${position * 100}%` }} />
        <input type="range" aria-label={zh ? '播放位置' : 'Track position'} aria-valuetext={timecode(elapsed)}
          min="0" max={duration} step="1" disabled={!duration} value={Math.floor(elapsed)}
          onChange={event => seek(event.currentTarget.valueAsNumber)} />
      </div>
      <div className="music-clock"><span>{timecode(elapsed)}</span><span>{timecode(duration || 304)}</span></div>
    </div>
  );
}

function Player({ music, close }: { music: Music; close: () => void }) {
  const [language] = useReadingLanguage();
  const zh = language === 'zh-CN';
  const { status, toggleMute, seek, duration, setVolume, volume, deviceVolume } = music;
  return (
    <section className="music-sheet" id="music-sheet" aria-label={zh ? '音乐播放器' : 'Music player'}>
      <header>
        <span className="music-status">{zh ? statusZh[status] : captions[status]}</span>
        <button type="button" className="music-close" onClick={close} aria-label={zh ? '关闭音乐控制' : 'Close music controls'}>
          <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" aria-hidden="true">
            <path d="M1 1L13 13M1 13L13 1" />
          </svg>
        </button>
      </header>
      <div className="music-piece">
        <div className="music-record" aria-hidden="true"><i /></div>
        <div>
          <h2 lang="fr">Clair <em>de lune</em></h2>
          <p>{zh ? '德彪西《月光》' : 'Claude Debussy'}</p>
        </div>
      </div>
      <Track duration={duration} seek={seek} />
      <div className="music-mixer">
        <button type="button" className="music-play" onClick={toggleMute}>
          <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor" aria-hidden="true">
            <path d={music.isMuted ? 'M1 1L11 7L1 13Z' : 'M1 1H4V13H1ZM8 1H11V13H8Z'} />
          </svg>
          {zh ? actionZh[status] : musicAction[status]}
        </button>
        {deviceVolume ? <span>{zh ? '设备音量' : 'Device volume'}</span> : (
          <label>
            <svg width="18" height="16" viewBox="0 0 18 16" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="M1 6H4L9 2V14L4 10H1ZM12 5Q15 8 12 11M14 2Q20 8 14 14" />
            </svg>
            <input type="range" aria-label={zh ? '音量' : 'Volume'} aria-valuetext={`${volume}%`}
              min="1" max="100" value={volume} onChange={event => setVolume(event.currentTarget.valueAsNumber)} />
            <span>{volume}%</span>
          </label>
        )}
      </div>
    </section>
  );
}

interface ControlProps {
  music: Music;
  light: boolean;
  available: boolean;
}

export function MusicControl({ music, light, available }: ControlProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const disclosure = useRef<HTMLButtonElement>(null);
  const [language] = useReadingLanguage();
  const zh = language === 'zh-CN';
  const action = zh ? actionZh[music.status] + '背景音乐《月光》' : `${musicAction[music.status]} background music (Clair de lune)`;
  function close() {
    setOpen(false);
    disclosure.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!available) setOpen(false);
    if (!open || !available) return;
    const outside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      close();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open, available]);

  return (
    <div ref={root} className="music" data-light={light} data-status={music.status} inert={!available}>
      <button type="button" className="music-toggle" onClick={music.toggleMute} aria-label={action} title={action}>
        <span className="music-bars" aria-hidden="true"><i /><i /><i /><i /><i /></span>
        <span>{music.status === 'error' ? (zh ? '重试' : 'Retry') : (zh ? '音乐' : 'Audio')}</span>
      </button>
      <span className="sr-only" role="status">{zh ? statusZh[music.status] : captions[music.status]}</span>
      <button type="button" className="music-disclosure" ref={disclosure} aria-label={zh ? '音乐控制' : 'Music controls'}
        title={zh ? '音乐控制' : 'Music controls'} aria-expanded={open} aria-controls={open ? 'music-sheet' : undefined}
        onClick={() => setOpen(value => !value)}>
        <svg width="12" height="7" viewBox="0 0 12 7" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M1 1L6 6L11 1" />
        </svg>
      </button>
      {open && available && <Player music={music} close={close} />}
    </div>
  );
}
