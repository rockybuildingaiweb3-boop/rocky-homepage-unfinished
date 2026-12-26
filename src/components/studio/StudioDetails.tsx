import { useLayoutEffect, useRef, useState } from 'react';
import { studioStories } from '../../data/studioStories';
import { BLOG_PAGES } from '../../data/site/blog';
import { projectStack } from '../../features/skills/projectStack';
import type { StudioProject } from '../../types';
import { ProjectEngraving } from './ProjectEngraving';
import { StudioArrows } from './StudioArrows';
import { ProjectTitle, StudioPlate } from './StudioPlate';

interface LanguageProps {
  language: 'en' | 'zh-CN';
  onLanguage: (language: 'en' | 'zh-CN') => void;
}

interface StudioDetailsProps extends LanguageProps {
  onExplore?: (skillId: string, scrollTop: number) => void;
  bookmark?: { skillId: string; scrollTop: number };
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

function ReadingLanguage({ language, onLanguage }: LanguageProps) {
  return (
    <div className="reading-language" role="group" aria-label={language === 'en' ? 'Reading language' : '阅读语言'}>
      {(['en', 'zh-CN'] as const).map(locale => (
        <button key={locale} lang={locale} type="button" onClick={() => onLanguage(locale)}
          aria-pressed={language === locale}>{locale === 'en' ? 'EN' : '中文'}</button>
      ))}
    </div>
  );
}

function Journal({ readings, language }: Pick<LanguageProps, 'language'> & { readings: NonNullable<StudioProject['readings']> }) {
  return (
    <div className="journal-sheet" lang={language}>
      <h3>{language === 'en' ? 'Selected essays' : '文章选读'}</h3>
      {readings[language].map(({ title, href }) => (
        <a key={href} href={href} target="_blank" rel="noopener noreferrer">
          {title} <ExternalMark />
        </a>
      ))}
    </div>
  );
}

export function StudioDetails({ project, index, count, onClose, onSelect, onExplore, bookmark, language: locale, onLanguage }: StudioDetailsProps) {
  const [preview, setPreview] = useState<string>();
  const story = studioStories[project.id]?.[locale];
  const zh = locale === 'zh-CN' ? studioStories[project.id]?.['zh-CN'] : undefined;
  const number = String(index + 1).padStart(2, '0');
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
    setPreview(undefined);
    if (contentRef.current) contentRef.current.scrollTop = bookmark?.scrollTop ?? 0;
    const origin = bookmark && contentRef.current?.querySelector<HTMLButtonElement>(`[data-tech="${bookmark.skillId}"]`);
    if (origin) {
      origin.focus({ preventScroll: true });
      origin.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    } else if (document.activeElement === document.body || document.activeElement === dialogRef.current) {
      closeRef.current?.focus({ preventScroll: true });
    }
  }, [project.id, bookmark]);

  return (
    <dialog ref={dialogRef} className="project-dialog" data-work={project.id} lang={locale} aria-labelledby="project-heading"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="project-spread">
        <header className="project-toolbar">
          <span className="studio-kicker">Studio <span /> {number} / {String(count).padStart(2, '0')}</span>
          {story && <ReadingLanguage language={locale} onLanguage={onLanguage} />}
          <button ref={closeRef} type="button" className="project-close" aria-label={zh ? '关闭作品详情' : 'Close project view'} onClick={onClose}>
            <span>{zh ? '关闭' : 'Close'}</span>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M2 2l16 16M2 18 18 2" stroke="currentColor" />
            </svg>
          </button>
        </header>
        <div className="project-scroll" ref={contentRef} tabIndex={0} aria-label={zh ? '项目介绍' : 'Project information'} role="region"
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
            <figure className="project-plate">
              <div className="project-art">
                <StudioPlate project={project} eager light />
                <ProjectEngraving id={project.id} />
              </div>
              {story && (
                <figcaption>
                  <span>{zh ? '图' : 'Fig.'} {number}</span>
                  {story.caption}
                </figcaption>
              )}
            </figure>
            <div className="project-copy">
              <p className="studio-kicker">{project.year} {project.year && <span />} {zh?.category ?? project.category}</p>
              <h2 id="project-heading" lang="en"><ProjectTitle text={project.title} /></h2>
              <p className="project-description">{story?.lead ?? project.details.description}</p>
              {project.readings && <Journal readings={project.readings} language={locale} />}
              {story && (
                <div className="project-story">
                  <section>
                    <h3>{zh ? '设计与技术' : 'The approach'}</h3>
                    <p>{story.approach}</p>
                  </section>
                  <section>
                    <h3>{zh ? '使用体验' : 'In use'}</h3>
                    <p>{story.outcome}</p>
                  </section>
                </div>
              )}
              <dl>
                <div><dt>{zh ? '角色' : 'Role'}</dt><dd>{zh?.roles ?? project.roles.join(' · ')}</dd></div>
                {project.metadata?.stack && (
                  <div>
                    <dt>{zh ? '技术' : 'Stack'}</dt>
                    <dd className="project-stack">
                      {projectStack(project.metadata.stack).map(({ label, skillId }) => (
                        skillId && onExplore ? (
                          <button type="button" key={label} data-tech={skillId}
                            onMouseEnter={() => setPreview(label)} onMouseLeave={() => setPreview(undefined)}
                            onFocus={() => setPreview(label)} onBlur={() => setPreview(undefined)}
                            aria-label={zh ? `前往技能星图查看 ${label}` : `Explore ${label} in Skills`}
                            onClick={() => onExplore(skillId, contentRef.current?.scrollTop ?? 0)}>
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
                {project.links?.map(({ link, text, type }) => (
                  <a key={link} href={project.readings && type === 'website' ? BLOG_PAGES[locale] : link} target="_blank" rel="noopener noreferrer">
                    {zh && text === 'Source code' ? '源代码' : zh && text === 'GitHub profile' ? 'GitHub 主页' : text} <ExternalMark />
                  </a>
                ))}
              </div>
            </div>
          </article>
        </div>
        <footer className="project-footer">
          <span role="status" aria-atomic="true">
            {preview ? (zh ? `在技能星图中查看 ${preview}` : `Explore ${preview} in Skills`)
              : zh?.summary || project.details.summary || project.title}
          </span>
          <StudioArrows subject="project" language={locale} previous={() => onSelect(index - 1)} next={() => onSelect(index + 1)}
            atStart={index === 0} atEnd={index === count - 1} />
        </footer>
      </div>
    </dialog>
  );
}
