import { useLayoutEffect, useMemo, useRef, useSyncExternalStore, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import { audioManager } from '../../features/audio';
import { recordings, type Recording } from '../../features/audio/recordings';
import { usePlayback } from '../../features/audio/useBackgroundMusic';
import { actionZh, musicAction, playbackStatus, titleFor } from './MusicControl';
import './listeningRoom.css';

type Music = ReturnType<typeof usePlayback>;

function timecode(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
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
  const preview = useRef<HTMLElement>(null);
  const width = useRef(0);
  const hidePreview = () => { if (preview.current) preview.current.hidden = true; };
  useLayoutEffect(() => {
    window.addEventListener('blur', hidePreview);
    window.addEventListener('resize', hidePreview);
    return () => {
      window.removeEventListener('blur', hidePreview);
      window.removeEventListener('resize', hidePreview);
    };
  }, []);
  const point = (event: PointerEvent<HTMLInputElement>) => {
    const marker = preview.current;
    if (!marker || !event.isPrimary || (event.pointerType === 'touch' && !event.buttons)) return;
    if (event.type !== 'pointermove') width.current = event.currentTarget.clientWidth;
    if (!width.current) return;
    const fraction = Math.max(0, Math.min(1, event.nativeEvent.offsetX / width.current));
    const label = timecode(Math.round(fraction * Math.floor(limit)));
    if (marker.textContent !== label) marker.textContent = label;
    marker.style.setProperty('--cue', (fraction * 100).toFixed(2) + '%');
    marker.hidden = false;
  };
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
        <b aria-hidden="true" ref={preview} hidden />
        <input type="range" aria-label={zh ? '播放位置' : 'Track position'} aria-valuetext={zh
            ? `已播放 ${timecode(elapsed)}，共 ${timecode(limit)}`
            : `${timecode(elapsed)} of ${timecode(limit)}`}
          min="0" max={Math.floor(limit)} step="1" value={Math.floor(elapsed)}
          aria-keyshortcuts="Shift+ArrowLeft Shift+ArrowRight"
          aria-description={zh ? '按住 Shift 配合左右方向键快退或快进十秒' : 'Shift and left or right arrow skips ten seconds'}
          onKeyDown={event => {
            hidePreview();
            if (!event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            seek(event.currentTarget.valueAsNumber + (event.key === 'ArrowLeft' ? -10 : 10));
          }}
          onPointerEnter={point} onPointerDown={point} onPointerMove={point}
          onPointerUp={event => { if (event.pointerType !== 'mouse') hidePreview(); }}
          onBlur={hidePreview} onPointerCancel={hidePreview} onPointerLeave={hidePreview}
          onChange={event => seek(event.currentTarget.valueAsNumber)} />
      </div>
      <div className="music-clock" aria-hidden="true">
        <span>{timecode(elapsed)}</span>
        <span className="music-jump"><kbd>⇧</kbd> <kbd>←</kbd> <kbd>→</kbd> {zh ? '跳转 10 秒' : 'Skip 10s'}</span>
        <span>{timecode(limit)}</span>
      </div>
    </div>
  );
}

export default function ListeningRoom({ close }: { close: () => void }) {
  const [language] = useReadingLanguage();
  const zh = language === 'zh-CN';
  const music = usePlayback();
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    return () => panel.close();
  }, []);
  const { status, toggleMute, seek, duration, setVolume, volume, deviceVolume, index, step, repeatOne } = music;
  const track = recordings[index];
  const action = zh ? actionZh[status] : musicAction[status];
  const repeat = music.stopAfter ? (zh ? '不循环' : 'Repeat off') : repeatOne ? (zh ? '单曲循环' : 'Repeat one') : (zh ? '列表循环' : 'Repeat all');
  const skip = (dir: 1 | -1) => (
    <button type="button" className={dir < 0 ? 'music-prev' : 'music-next'} onClick={() => step(dir)}
      aria-label={dir < 0 ? (zh ? '上一首' : 'Previous track') : (zh ? '下一首' : 'Next track')}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="currentColor">
        <path d="M3 3L13 9L3 15ZM14 3H15.5V15H14Z" />
      </svg>
    </button>
  );
  const words = track.title.split(' ');
  return createPortal(
    <dialog className="listening-room" ref={dialog} lang={language} aria-labelledby="room-title"
      data-status={status} onKeyDown={e => e.stopPropagation()}
      onClick={e => { e.stopPropagation(); if (e.target === e.currentTarget) close(); }}
      onCancel={e => { e.stopPropagation(); e.preventDefault(); close(); }}>
      <div className="music-sheet" data-piece={track.id}>
        <header>
          <svg className="room-dial" aria-hidden="true" viewBox="-25 -25 50 50" width="44" height="44" fill="none" stroke="currentColor">
            <circle r="20" strokeDasharray=".6 2.02" strokeWidth="3" /><circle r="17" strokeWidth=".6" />
            <path d="M0-24V24M-24 0H24M-9-9L9 9M9-9L-9 9" strokeWidth=".7" />
            <path d="M0-15Q1-1 12 0Q1 1 0 15Q-1 1-12 0Q-1-1 0-15" fill="currentColor" />
          </svg>
          <h2 id="room-title">{zh ? '听音室' : <>The Listening <em>Room</em></>}</h2>
          <button type="button" className="music-close" onClick={close} aria-label={zh ? '关闭听音室' : 'Close listening room'}>
            <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" aria-hidden="true">
              <path d="M2 2L18 18M2 18L18 2" />
            </svg>
          </button>
        </header>
        <div className="music-piece">

          <div className="pressing" aria-hidden="true">
            <div className="music-record">
              <div className="record-sky" key={track.id}>
                <svg viewBox="-80 -80 160 160" fill="none" stroke="currentColor" strokeWidth=".65">
                  <circle r="76" strokeDasharray=".6 3.38" strokeWidth="3" />
                  <circle r="70" /><circle r="45" strokeDasharray="1 3" />
                  <path d="M-65 0A65 65 0 0 1 65 0" id="press-label" stroke="none" />
                  <text fill="currentColor" stroke="none" textAnchor="middle"><textPath href="#press-label" startOffset="50%">ROCKY BABCOCK　 ✦　 0{index + 1}</textPath></text>
                  <path d="M-53 22 Q0 78 53 22M-44 26Q0 94 44 26" />
                  <circle cy="43" r="3" fill="currentColor" />
                </svg>
                <Emblem id={track.id} />
              </div>
            </div>
            <div className="record-jacket">
              <img key={track.id} src={'/assets/imgs/editions/' + track.id + '.webp'} alt=""
                width="760" height="760" draggable={false}
                onLoad={event => { event.currentTarget.dataset.inked = 'true'; }} />
              <svg className="sleeve-orbits" viewBox="-100 -100 200 200" fill="none" stroke="currentColor" aria-hidden="true">
                <circle r="79" strokeDasharray="1 4" />
                <circle r="74" />
                {Array.from({ length: 12 }, (_, i) => (
                  <ellipse key={i} rx="73" ry="48" transform={`rotate(${i * 15})`} strokeWidth=".55" />
                ))}
                <path d="M0-88V-66M0 66V88M-88 0H-66M66 0H88" />
              </svg>
              <Emblem id={track.id} />
            </div>
          </div>
          <span className="record-announcement" role="status" aria-atomic="true">
            {titleFor(track, zh)} · {playbackStatus(music, zh)}
          </span>
          <div className="music-credit" key={track.title}>
            <span className="music-status" aria-hidden="true">{playbackStatus(music, zh)}</span>
            <h3 lang={zh ? 'zh-CN' : index === 0 ? 'fr' : 'en'}>{zh ? track.zh : <>{words[0]} <em>{words.slice(1).join(' ')}</em></>}</h3>
            <p>{zh ? track.creditZh : track.credit}</p>
          </div>
        </div>
        <div className="music-desk">
          <div className="music-program">
            <h3>{zh ? '夜曲选集' : 'Nocturnes'}</h3>
            <span>0{index + 1} / 0{recordings.length}</span>
          </div>
          <ol className="music-list" aria-label={zh ? '曲目' : 'Tracks'}>
            {recordings.map((piece, i) => (
              <li key={piece.id}>
                <button type="button" aria-current={i === index ? 'true' : undefined}
                  aria-label={(i === index ? action : zh ? '播放' : 'Play') + ' ' + titleFor(piece, zh)}
                  onClick={() => music.select(i)}>
                  <span className="track-number" aria-hidden="true">0{i + 1}</span>
                  <Emblem id={piece.id} />
                  <span className="music-name" lang={zh ? 'zh-CN' : i === 0 ? 'fr' : 'en'}>{titleFor(piece, zh)}</span>
                  <span className="music-bars" aria-hidden="true"><i /><i /><i /><i /><i /></span>
                  <span>{timecode(piece.seconds)}</span>
                </button>
              </li>
            ))}
          </ol>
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
          <div className="music-options">
            <button type="button" className="music-repeat" onClick={music.toggleRepeat}
              aria-label={zh ? '单曲循环' : 'Repeat one track'} aria-pressed={repeatOne} title={repeat}>
              <svg width="17" height="17" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.2" fill="none" aria-hidden="true">
                <path d="M2 10V7Q2 4 5 4H15L12 1M16 8V11Q16 14 13 14H3L6 17" />
              </svg>{repeat}
            </button>
            <button type="button" aria-pressed={music.stopAfter} className="music-stop" onClick={music.toggleStopAfter}>
              <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M7 1a8 8 0 1 0 10 10A8 8 0 0 1 7 1Z" />
                <path d={music.stopAfter ? 'm8 6 3 3 6-7' : 'M13 1v6m-3-3h6'} />
              </svg>
              {zh ? '播完这首停止' : 'Stop after track'}
            </button>
          </div>
        </div>
      </div>
    </dialog>,
    document.body
  );
}
