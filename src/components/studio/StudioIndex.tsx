import { studioStories } from '../../data/studioStories';
import { useRef, useState } from 'react';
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
      <dialog data-work={featured.id} ref={dialog} onClose={() => setPreview(undefined)} aria-labelledby="studio-directory-heading" className="studio-directory"
        onKeyDown={event => event.stopPropagation()}
        onClick={event => { if (event.currentTarget === event.target) dialog.current?.close(); }}>
        <div>
          {preview !== undefined && <figure key={featured.id} aria-hidden="true" className="directory-print">
            <div className="directory-medallion">
              <StudioPlate project={featured} art={story?.object} />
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
