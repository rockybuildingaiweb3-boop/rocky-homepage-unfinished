import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { studioThumbnail, type PaperObject } from '../../data/studioStories';

interface LoupeProps {
  art: PaperObject;
  onOpen: () => void;
  title: string;
  language?: 'en' | 'zh-CN';
}

// The lens and the background use the same fractional coordinates.
// The selected point stays at the optical centre through any resize.
export function StudioLoupe({ art, title, language, onOpen }: LoupeProps) {
  const zh = language === 'zh-CN';
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const control = useRef<HTMLButtonElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const point = useRef(art.focus);

  function position(plane: HTMLDivElement, x: number, y: number) {
    const clamp = (n: number) => Math.min(97, Math.max(3, n));
    point.current = [clamp(x), clamp(y)];
    plane.style.setProperty('--lens-x', point.current[0] + '%');
    plane.style.setProperty('--lens-y', point.current[1] + '%');
  }

  useLayoutEffect(() => {
    const plane = surface.current;
    if (open && plane) {
      position(plane, ...art.focus);
      plane.focus({ preventScroll: true });
    }
  }, [open, art.focus]);

  function locate(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) return;
    const plane = event.currentTarget;
    if (event.type === 'pointerdown') {
      plane.focus({ preventScroll: true });
      plane.setPointerCapture(event.pointerId);
    }
    const { left, top, width, height } = plane.getBoundingClientRect();
    position(plane, 100 * (event.clientX - left) / width, 100 * (event.clientY - top) / height);
  }

  function move(event: KeyboardEvent<HTMLDivElement>) {
    const { key, currentTarget: plane } = event;
    if (key === 'Escape') {
      event.stopPropagation();
      setOpen(false);
      control.current?.focus({ preventScroll: true });
      return;
    }
    const dx = Number(key === 'ArrowRight') - Number(key === 'ArrowLeft');
    const dy = Number(key === 'ArrowDown') - Number(key === 'ArrowUp');
    if (!dx && !dy) return;
    event.stopPropagation();
    event.preventDefault();
    position(plane, point.current[0] + dx * 5, point.current[1] + dy * 5);
  }

  const proof = studioThumbnail(art);
  return (
    <>
      <button className="loupe-toggle" ref={control} type="button" aria-pressed={open}
        aria-label={zh ? (open ? '关闭放大镜' : '放大 ' + title) : (open ? 'Close magnifier' : 'Magnify ' + title)}
        onClick={() => { if (!open) onOpen(); setOpen(!open); }}>
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="10" cy="10" r="8" />
          <path d="m16 16 6 6M6 10h8" />
          {!open && <path d="M10 6v8" />}
        </svg>
        <span>{zh ? (open ? '收起' : '看细节') : (open ? 'Close lens' : 'Look closer')}</span>
      </button>
      {open &&
        <div className="loupe-plane" tabIndex={0} role="group" aria-label={zh ? art.altZh : art.alt}
          aria-describedby="lens-keys" onKeyDown={move} ref={surface}
          onPointerMove={locate} onPointerDown={locate}
          onBlur={event => {
            if (event.relatedTarget && event.relatedTarget !== control.current) setOpen(false);
          }}>
          <span id="lens-keys" className="sr-only">
            {zh ? '用方向键或拖动来移动镜头。按 Esc 关闭放大镜。' : 'Move with the arrow keys or drag. Escape closes the magnifier.'}
          </span>
          <span className="loupe-glass">
            <img src={failed ? proof : art.src} style={{ backgroundImage: 'url(' + proof + ')' }} draggable={false} alt="" onError={() => setFailed(true)} />
          </span>
        </div>
      }
    </>
  );
}
