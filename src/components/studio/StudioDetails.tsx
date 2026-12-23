import { useLayoutEffect, useRef } from 'react';
import { projectStack } from '../../features/skills/projectStack';
import type { StudioProject } from '../../types';
import { ProjectEngraving } from './ProjectEngraving';
import { StudioArrows } from './StudioArrows';

interface LanguageProps {
  language: 'en' | 'zh-CN';
  onLanguage: (language: 'en' | 'zh-CN') => void;
}

interface StudioDetailsProps extends LanguageProps {
  onExplore?: (skillId: string) => void;
  restoreSkill?: string;
  project: StudioProject;
  index: number;
  count: number;
  onClose: () => void;
  onSelect: (index: number) => void;
}

function ExternalMark() {
  return (
    <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M2 16 16 2M4 2h12v12" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function Journal({ readings, language, onLanguage }: LanguageProps & { readings: NonNullable<StudioProject['readings']> }) {
  return (
    <div className="journal-sheet" lang={language}>
      <span className="journal-bookmark" aria-hidden="true"><span className="rb-monogram" /></span>
      <div className="journal-masthead">
        <span lang="en">Rocky Blog</span>
        <div role="group" aria-label="Reading language">
          {(['en', 'zh-CN'] as const).map(locale => (
            <button key={locale} lang={locale} type="button" onClick={() => onLanguage(locale)}
              aria-pressed={language === locale}>{locale === 'en' ? 'EN' : '中文'}</button>
          ))}
        </div>
      </div>
      <ProjectEngraving id="rocky-blog" />
      <p>{language === 'en' ? 'Selected writing · imrocky.cv' : '文章选读 · imrocky.cv'}</p>
      {readings[language].map(({ title, href }) => (
        <a key={href} href={href} target="_blank" rel="noopener noreferrer">
          {title} <ExternalMark />
        </a>
      ))}
    </div>
  );
}

export function StudioDetails({ project, index, count, onClose, onSelect, onExplore, restoreSkill, ...language }: StudioDetailsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const original = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      document.documentElement.style.overflow = original;
    };
  }, []);

  useLayoutEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
    const origin = restoreSkill && contentRef.current?.querySelector<HTMLButtonElement>(`[data-tech="${restoreSkill}"]`);
    if (origin) {
      origin.focus({ preventScroll: true });
      origin.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    } else if (document.activeElement === document.body || document.activeElement === dialogRef.current) {
      closeRef.current?.focus({ preventScroll: true });
    }
  }, [project.id, restoreSkill]);

  return (
    <dialog ref={dialogRef} className="project-dialog" aria-labelledby="project-heading"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="project-spread">
        <header className="project-toolbar">
          <span className="studio-kicker">Studio <span /> {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
          <button ref={closeRef} type="button" className="project-close" aria-label="Close project view" onClick={onClose}>
            <span>Close</span>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M2 2l16 16M2 18 18 2" stroke="currentColor" />
            </svg>
          </button>
        </header>
        <div className="project-scroll" ref={contentRef} tabIndex={0} aria-label="Project information" role="region"
          onTouchStart={(event) => {
            const finger = event.touches[0];
            swipe.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null;
          }}
          onTouchCancel={() => { swipe.current = null; }}
          onTouchEnd={(event) => {
            const start = swipe.current;
            swipe.current = null;
            if (!start) return;
            const dx = event.changedTouches[0].clientX - start.x;
            const dy = event.changedTouches[0].clientY - start.y;
            if (Math.abs(dx) > Math.max(60, Math.abs(dy) * 1.6)) onSelect(index - Math.sign(dx));
          }}
        >
          <article key={project.id} className="project-page">
            <div className="project-art">
              <picture>
                {project.imageWebp && <source srcSet={project.imageWebp} type="image/webp" />}
                <img src={project.image} alt={`${project.title} cover`} draggable={false} />
              </picture>
              {project.readings ? <Journal readings={project.readings} {...language} /> : <ProjectEngraving id={project.id} />}
            </div>
            <div className="project-copy">
              <p className="studio-kicker">{project.year} {project.year && <span />} {project.category}</p>
              <h2 id="project-heading">{project.title}</h2>
              <p className="project-description">{project.details.description}</p>
              <dl>
                <div><dt>Role</dt><dd>{project.roles.join(' · ')}</dd></div>
                {project.metadata?.stack && (
                  <div>
                    <dt>Stack</dt>
                    <dd className="project-stack">
                      {projectStack(project.metadata.stack).map(({ label, skillId }) => (
                        skillId && onExplore ? (
                          <button type="button" key={label} data-tech={skillId}
                            aria-label={`Explore ${label} in Skills`} onClick={() => onExplore(skillId)}>
                            {label}
                            <svg viewBox="0 0 12 12" width="12" height="12" fill="none" aria-hidden="true">
                              <path d="M2 2l8 8M2 10h8V2" stroke="currentColor" strokeWidth="1.2" />
                            </svg>
                          </button>
                        ) : <span key={label}>{label}</span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
              <div className="project-links">
                {project.links?.map(({ link, text }) => (
                  <a key={link} href={link} target="_blank" rel="noopener noreferrer">
                    {text} <ExternalMark />
                  </a>
                ))}
              </div>
            </div>
          </article>
        </div>
        <footer className="project-footer">
          <span role="status" aria-atomic="true">{project.details.summary || project.title}</span>
          <StudioArrows subject="project" previous={() => onSelect(index - 1)} next={() => onSelect(index + 1)}
            atStart={index === 0} atEnd={index === count - 1} />
        </footer>
      </div>
    </dialog>
  );
}
