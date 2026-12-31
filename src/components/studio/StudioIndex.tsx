import { studioStories } from '../../data/studioStories';
import { useEffect, useRef, useState } from 'react';
import type { StudioProject } from '../../types';
import { ProjectTitle, StudioPlate, StudioProof } from './StudioPlate';

interface IndexProps {
  projects: StudioProject[];
  current: number;
  ready: boolean;
  onOpen: () => void;
  language?: 'en' | 'zh-CN';
  onSelect: (index: number) => void;
}

export function StudioIndex({ projects, current, ready, onOpen, onSelect, language }: IndexProps) {
  const zh = language === 'zh-CN';
  const dialog = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState<number>();
  const [print, setPrint] = useState<number>();
  // The small directory only shows the five proofs. On a wide page let
  // the visitor move across several rows before ordering a large print.
  useEffect(() => {
    if (preview === undefined) return;
    const wide = matchMedia('(width > 860px) and (height > 550px)');
    let timer: number;
    const schedule = () => {
      window.clearTimeout(timer);
      if (wide.matches) timer = window.setTimeout(() => setPrint(preview), 180);
      else setPrint(undefined);
    };
    schedule();
    wide.addEventListener('change', schedule);
    return () => {
      window.clearTimeout(timer);
      wide.removeEventListener('change', schedule);
    };
  }, [preview]);
  const index = preview ?? current;
  const featured = projects[index];
  const story = studioStories[featured.id];
  return (
    <>
      <button type="button" className="studio-index-trigger" aria-haspopup="dialog"
        onClick={() => { onOpen(); setPreview(current); dialog.current?.showModal(); }}>
        <svg width="21" height="16" viewBox="0 0 21 16" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M0 2h2m4 0h15M0 8h2m4 0h15M0 14h2m4 0h15" />
        </svg>
        {zh ? '作品目录' : 'Project index'}
      </button>
      <dialog data-work={featured.id} ref={dialog} onClose={() => { setPreview(undefined); setPrint(undefined); }} aria-labelledby="studio-directory-heading" className="studio-directory"
        onKeyDown={event => {
          event.stopPropagation();
          if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
          const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
          if (!keys.includes(event.key)) return;
          const rows = event.currentTarget.querySelectorAll<HTMLButtonElement>('li button');
          const from = Array.from(rows).indexOf(event.target as HTMLButtonElement);
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? rows.length - 1
            : from < 0 ? current : (from + (event.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
          event.preventDefault();
          rows[next]?.focus();
        }}
        onClick={event => { if (event.currentTarget === event.target) dialog.current?.close(); }}>
        <div>
          {preview !== undefined && <figure key={featured.id} aria-hidden="true" className="directory-print">
            <div className="directory-medallion">
              {print === index
                ? <StudioPlate project={featured} art={story?.object} />
                : <StudioProof project={featured} />}
            </div>
            <figcaption><span>{zh ? '图版' : 'Plate'} · 0{index + 1}</span>
              <p>{zh ? story?.['zh-CN'].lead : story?.introduction}</p>
            </figcaption>
          </figure>}
          <header>
            <h2 id="studio-directory-heading">{zh ? <>作品<em>目录</em></> : <>Project <em>Index</em></>}</h2>
            <button type="button" className="project-close" aria-label={zh ? '关闭作品目录' : 'Close project index'}
              onClick={() => dialog.current?.close()}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M2 2l16 16M2 18 18 2" />
              </svg>
            </button>
          </header>
          <ol onMouseLeave={() => {
            if (!dialog.current?.querySelector('li button:focus-visible')) setPreview(current);
          }}>
            {projects.map((project, index) => (
              <li key={project.id} data-work={project.id}>
                <button type="button" data-preview={preview === index} onMouseEnter={() => setPreview(index)} onFocus={() => setPreview(index)}
                  aria-current={current === index ? 'true' : undefined} aria-haspopup="dialog" onClick={() => {
                  dialog.current?.close();
                  onSelect(index);
                }}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <StudioProof project={project} ready={ready} />
                  <span className="directory-type"><span lang="en"><ProjectTitle text={project.title} /></span>
                    <small lang="en">{project.metadata?.stack}</small>
                  </span>
                  <span>{project.year}</span>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" aria-hidden="true">
                    <path d="M1 17 17 1M3 1h14v14" />
                  </svg>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </dialog>
    </>
  );
}
