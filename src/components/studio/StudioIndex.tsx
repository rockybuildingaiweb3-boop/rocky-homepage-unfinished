import { useRef } from 'react';
import type { StudioProject } from '../../types';
import { ProjectTitle, StudioProof } from './StudioPlate';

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
  return (
    <>
      <button type="button" className="studio-index-trigger" aria-haspopup="dialog"
        onClick={() => { onOpen(); dialog.current?.showModal(); }}>
        <svg width="21" height="16" viewBox="0 0 21 16" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M0 2h2m4 0h15M0 8h2m4 0h15M0 14h2m4 0h15" />
        </svg>
        {zh ? '作品目录' : 'Project index'}
      </button>
      <dialog ref={dialog} aria-labelledby="studio-directory-heading" className="studio-directory"
        onKeyDown={event => event.stopPropagation()}
        onClick={event => { if (event.currentTarget === event.target) dialog.current?.close(); }}>
        <div>
          <header>
            <h2 id="studio-directory-heading">{zh ? <>作品<em>目录</em></> : <>Project <em>Index</em></>}</h2>
            <button type="button" className="project-close" aria-label={zh ? '关闭作品目录' : 'Close project index'}
              onClick={() => dialog.current?.close()}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M2 2l16 16M2 18 18 2" />
              </svg>
            </button>
          </header>
          <ol>
            {projects.map((project, index) => (
              <li key={project.id} data-work={project.id}>
                <button type="button" aria-current={current === index ? 'true' : undefined} aria-haspopup="dialog" onClick={() => {
                  dialog.current?.close();
                  onSelect(index);
                }}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <StudioProof project={project} ready={ready} />
                  <span lang="en"><ProjectTitle text={project.title} /></span>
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
