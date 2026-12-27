import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { recordings, type Recording } from '../../features/audio/recordings';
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

function playbackStatus(music: Music, zh: boolean) {
  if (music.slow) return zh ? '缓冲中 · 可取消' : 'Buffering · Cancel';
  return zh ? statusZh[music.status] : captions[music.status];
}

function timecode(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

function titleFor(track: Recording, zh: boolean) {
  return zh ? track.zh : track.title;
}

function Emblem({ id }: Pick<Recording, 'id'>) {
  return (
    <svg className="music-emblem" aria-hidden="true" width="28" height="28" viewBox="-16 -16 32 32"
      fill="none" stroke="currentColor" strokeLinejoin="round">
      {id === 'moon' && <>
        <path d="M-1-11A11 11 0 1 0 11 2A10 10 0 0 1-1-11Z" fill="currentColor" fillOpacity=".28" />
        <path d="M6-13Q6-7 11-7Q6-7 6-1Q6-7 1-7Q6-7 6-13Z" fill="currentColor" />
      </>}
      {id === 'boat' && <>
        <path d="M-14-4L0 2L14-4L7 7H-7ZM-6-1L0-10L6-1M0-10V2L7 7M0 2L-7 7" fill="currentColor" fillOpacity=".18" />
        <path d="M-10 10H8M-4 13H3" />
      </>}
      {id === 'stars' && <>
        <circle r="10" strokeDasharray="1 2" />
        <ellipse rx="16" ry="4.5" transform="rotate(-27)" />
        <path d="M0-13Q1-1 9 0Q1 1 0 13Q-1 1-9 0Q-1-1 0-13Z" fill="currentColor" />
      </>}
    </svg>
  );
}

// Only the open waveform listens to the clock. The cover, navigation and
// playlist stay out of React's timeupdate path.
function Track({ track, duration, seek }: Pick<Music, 'duration' | 'seek'> & { track: Recording }) {
  const [language] = useReadingLanguage();
  const zh = language === 'zh-CN';
  const elapsed = useSyncExternalStore(audioManager.subscribeTime, audioManager.getTime);
  const limit = duration || track.seconds;
  const position = Math.min(1, elapsed / limit);
  const score = useMemo(() => track.score.map((h, i) => `M${i * 4 + 2} ${17 - h / 2}v${h}`).join(''), [track]);
  const [preview, setPreview] = useState<number>();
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
        {preview !== undefined && <b aria-hidden="true" style={{ left: `clamp(22px, ${preview * 100}%, 100% - 22px)` }}>{timecode(preview * limit)}</b>}
        <input type="range" aria-label={zh ? '播放位置' : 'Track position'} aria-valuetext={timecode(elapsed) + ' / ' + timecode(limit)}
          min="0" max={Math.floor(limit)} step="1" value={Math.floor(elapsed)}
          onPointerMove={event => {
            if (event.pointerType === 'touch' && !event.buttons) return;
            const bounds = event.currentTarget.getBoundingClientRect();
            setPreview(Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)));
          }}
          onPointerUp={event => { if (event.pointerType !== 'mouse') setPreview(undefined); }}
          onPointerCancel={() => setPreview(undefined)}
          onPointerLeave={() => setPreview(undefined)}
          onChange={event => seek(event.currentTarget.valueAsNumber)} />
      </div>
      <div className="music-clock" aria-hidden="true"><span>{timecode(elapsed)}</span><span>{timecode(limit)}</span></div>
    </div>
  );
}

function Player({ music, close }: { music: Music; close: () => void }) {
  const [language] = useReadingLanguage();
  const zh = language === 'zh-CN';
  const { status, toggleMute, seek, duration, setVolume, volume, deviceVolume, index, step, repeatOne } = music;
  const track = recordings[index];
  const action = zh ? actionZh[status] : musicAction[status];
  const repeat = repeatOne ? (zh ? '单曲循环' : 'Repeat one') : (zh ? '列表循环' : 'Repeat all');
  const skip = (dir: 1 | -1) => (
    <button type="button" className={dir < 0 ? 'music-prev' : 'music-next'} onClick={() => step(dir)}
      aria-label={dir < 0 ? (zh ? '上一首' : 'Previous track') : (zh ? '下一首' : 'Next track')}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="currentColor">
        <path d="M3 3L13 9L3 15ZM14 3H15.5V15H14Z" />
      </svg>
    </button>
  );
  const words = track.title.split(' ');
  return (
    <section className="music-sheet" id="music-sheet" data-piece={track.id} aria-label={zh ? '音乐播放器' : 'Music player'}>
      <div className="music-panorama" key={track.id} aria-hidden="true" />
      <header>
        <span className="music-status">{playbackStatus(music, zh)}</span>
        <button type="button" className="music-close" onClick={close} aria-label={zh ? '关闭音乐控制' : 'Close music controls'}>
          <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" aria-hidden="true">
            <path d="M1 1L13 13M1 13L13 1" />
          </svg>
        </button>
      </header>
      <div className="music-piece">
        <div key={track.id}>
          <h2 lang={zh ? 'zh-CN' : index === 0 ? 'fr' : 'en'}>{zh ? track.zh : <>{words[0]} <em>{words.slice(1).join(' ')}</em></>}</h2>
          <p>{zh ? track.creditZh : track.credit}</p>
        </div>
        <div className="music-record" aria-hidden="true"><i><Emblem id={track.id} /></i></div>
      </div>
      <Track key={track.id} track={track} duration={duration} seek={seek} />
      <div className="music-transport">
        {skip(-1)}
        <button type="button" className="music-play" onClick={toggleMute} aria-label={action + ' ' + titleFor(track, zh)} title={action}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            {status === 'error' ? (
              <path fill="none" stroke="currentColor" strokeWidth="1.6" d="M15 8a6.2 6.2 0 1 0-.8 4M15 2v6H9" />
            ) : <path d={music.isMuted ? 'M4 1L17 9L4 17Z' : status === 'loading' ? 'M3 3H15V15H3Z' : 'M3 2H7V16H3ZM11 2H15V16H11Z'} />}
          </svg>
        </button>
        {skip(1)}
      </div>
      <div className="music-program">
        <h3>{zh ? '夜曲选集' : 'Nocturnes'}</h3>
        <button type="button" className="music-repeat" onClick={music.toggleRepeat}
          aria-label={zh ? '单曲循环' : 'Repeat one track'} aria-pressed={repeatOne} title={repeat}>
          <svg width="17" height="17" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.2" fill="none" aria-hidden="true">
            <path d="M2 10V7Q2 4 5 4H15L12 1M16 8V11Q16 14 13 14H3L6 17" />
          </svg>{repeat}
        </button>
      </div>
      <ol className="music-list">
        {recordings.map((piece, i) => (
          <li key={piece.id}>
            <button type="button" aria-current={i === index ? 'true' : undefined}
              aria-label={(i === index ? action : zh ? '播放' : 'Play') + ' ' + titleFor(piece, zh)}
              onClick={() => music.select(i)}>
              <Emblem id={piece.id} />
              <span lang={zh ? 'zh-CN' : i === 0 ? 'fr' : 'en'}>{titleFor(piece, zh)}</span>
              <span className="music-bars" aria-hidden="true"><i /><i /><i /><i /><i /></span>
              <span>{timecode(piece.seconds)}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="music-mixer">
        {deviceVolume ? <span>{zh ? '请用设备音量键调节' : 'Use device volume keys'}</span> : (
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
  const piece = titleFor(recordings[music.index], zh);
  const action = zh ? actionZh[music.status] + '背景音乐《' + piece + '》' : `${musicAction[music.status]} background music (${piece})`;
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
      <span className="sr-only" role="status">{playbackStatus(music, zh)} · {piece}</span>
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
