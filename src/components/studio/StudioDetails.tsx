import type { ReadingPlace } from '../../features/scroll/readingPlace';
import { ReadingIndex } from './ReadingIndex';
import { useReadingPlace } from './useReadingPlace';
import { memo, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { audioManager } from '../../features/audio';
import { recordings } from '../../features/audio/recordings';
import { SIGNATURE_STROKE_DEFS } from '../ceremony/signatureGeometry';
import { studioStories } from '../../data/studioStories';
import { BLOG_PAGES } from '../../data/site/blog';
import { projectStack } from '../../features/skills/projectStack';
import type { StudioProject } from '../../types';
import { CoverImprint, ProjectEngraving } from './ProjectEngraving';
import { RoomButton } from '../layout/MusicControl';
import { WorkLink } from './WorkLink';
import { StudioArrows } from './StudioArrows';
import { ProjectTitle, StudioPlate } from './StudioPlate';

interface LanguageProps {
  language: 'en' | 'zh-CN';
  onLanguage: (language: 'en' | 'zh-CN') => void;
}

interface JournalSettings {
  settings: { parallel: boolean; airy: boolean };
  onSettings: (settings: JournalSettings['settings']) => void;
}

interface StudioDetailsProps extends LanguageProps, JournalSettings {
  onExplore?: (skillId: string, scrollTop: number) => void;
  bookmark?: { skillId: string; scrollTop: number };
  positions: Map<string, ReadingPlace>;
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

// The illustration responds to the essay under the pointer or keyboard.
const JournalCover = memo(function JournalCover() {
  return (
    <div className="journal-weather" aria-hidden="true">
      <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="evening-rain" fill="none" stroke="currentColor">
        {[0, 1, 2].map(layer => (
          <path key={layer} strokeWidth={.45 + layer * .16} d={Array.from({ length: 78 }, (_, i) => {
            const x = (i * 157 + layer * 31) % 470;
            const y = (i * i * 13 + i * 27 + 37 * layer) % 540 - 180;
            return `M${x} ${y}l-3 ${10 + layer * 3}`;
          }).join(' ')} />
        ))}
      </svg>
      <svg className="journal-autograph" viewBox="0 0 1150 360" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
        {SIGNATURE_STROKE_DEFS.map((stroke, i) =>
          <path key={stroke.id} d={stroke.pathD} pathLength="1" style={{ transitionDelay: `${i * .066}s` }} />)}
      </svg>
    </div>
  );
});

function Journal({ readings, language, onTypeset, settings, onSettings }: Pick<LanguageProps, 'language'> & JournalSettings & {
  readings: NonNullable<StudioProject['readings']>;
  onTypeset: (update: () => void) => void;
}) {
  const { parallel, airy } = settings;
  const zh = language === 'zh-CN';
  const facing = zh ? 'en' : 'zh-CN';
  return (
    <div className="journal-sheet" data-airy={airy} lang={language} data-passage="essays" tabIndex={-1} role="group" aria-labelledby="essay-heading">
      <div className="journal-heading">
        <h3 id="essay-heading">{zh ? '文章选读' : 'Selected reading'}</h3>
        <button type="button" className="journal-pair" aria-pressed={parallel} onClick={() => onTypeset(() => onSettings({ airy, parallel: !parallel }))}>
          <svg width="20" height="18" viewBox="0 0 22 18" stroke="currentColor" strokeWidth="1" fill="none" aria-hidden="true">
            <path d="M1 2Q6 1 11 4Q16 1 21 2V15Q16 14 11 17Q6 14 1 15ZM11 4V17M3.5 6L8.5 7M3.5 9L8.5 10M13.5 7L18.5 6M13.5 10L18.5 9"/>
          </svg>
          {zh ? '中英对读' : 'Parallel text'}
        </button>
      </div>
      <div className="type-study" role="group" aria-labelledby="type-caption">
        <span id="type-caption">{zh ? '展厅排版试读' : 'Type preview'}</span>
        <i aria-hidden="true" />
        {[false, true].map(loose => (
          <button key={String(loose)} type="button" aria-pressed={airy === loose}
            onClick={() => { if (airy !== loose) onTypeset(() => onSettings({ parallel, airy: loose })); }}>
            <svg width="19" height="18" viewBox="0 0 19 18" aria-hidden="true" stroke="currentColor">
              <path d={loose ? 'M3 2H16M3 9H16M3 16H12' : 'M1 3H18M1 7H18M1 11H18M1 15H11'} />
            </svg>
            {loose ? (zh ? '舒展' : 'Airy') : (zh ? '书页' : 'Book')}
          </button>
        ))}
      </div>
      {readings[language].map(({ title, href, kind, introduction, minutes }) => {
        const opposite = readings[facing].find(item => item.kind === kind);
        return (
          <div className="journal-entry" data-kind={kind} key={kind}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              <svg className="essay-drawing" width="48" height="38" viewBox="0 0 48 38" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
                {kind === 'essay' ? (
                  <>
                    <path d="M5 18Q8 6 22 6Q36 6 40 18Q35 15 30 19Q23 15 16 19Q10 15 5 18ZM16 19Q16 10 22 6Q29 10 30 19M22 3V6M23 17V29Q23 36 29 32Q31 31 30 28" />
                    <path strokeDasharray="2 3" d="M5 5 1 14M13 1 10 7M36 1 34 7M43 5 40 13M8 22 4 30M18 21 12 35M37 21 32 32M44 18 39 30" />
                  </>
                ) : (
                  <path d="M7 36Q15 24 37 7M13 29Q11 13 28 7L44 2L39 13L31 17H36Q27 26 13 29ZM9 32Q21 30 27 32T44 32" />
                )}
              </svg>
              <span className="essay-print">
                <small>
                  {zh ? (kind === 'essay' ? '随笔' : '技术手记') : (kind === 'essay' ? 'Essay' : 'Field notes')}
                  <i />{minutes}{zh ? ' 分钟' : ' min'}
                </small>
                <strong>{title}</strong>
                <span>{introduction}</span>
              </span>
              <ExternalMark />
            </a>
            {parallel && opposite && (
              <a className="journal-facing" lang={facing} href={opposite.href} target="_blank" rel="noopener noreferrer">
                <i aria-hidden="true">{zh ? 'EN' : '中文'}</i>
                <span className="essay-print">
                  <small>{opposite.minutes}{zh ? ' min' : ' 分钟'}</small>
                  <strong>{opposite.title}</strong>
                  <span>{opposite.introduction}</span>
                </span>
                <ExternalMark />
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}

// A modal takes the top bar out of the tab order. Keep one quiet control
// within reach, without opening another player or subscribing to its clock.
function ReadingMusic({ language }: Pick<LanguageProps, 'language'>) {
  const { index, status, duration, isMuted } = useSyncExternalStore(audioManager.subscribe, audioManager.getState);
  if (status === 'paused' && !duration) return null;
  const zh = language === 'zh-CN';
  const track = recordings[index];
  const name = zh ? track.zh : track.title;
  const label = (zh
    ? { playing: '暂停', paused: '继续播放', loading: '取消加载', error: '重试' }
    : { playing: 'Pause', paused: 'Resume', loading: 'Cancel', error: 'Retry' })[status] + ' ' + name;
  return (
    <button type="button" className="reading-music" aria-label={label} title={label}
      data-playing={status === 'playing'} onClick={audioManager.toggleMute}>
      <svg width="28" height="28" viewBox="-16 -16 32 32" fill="none" stroke="currentColor" aria-hidden="true">
        <circle r="13" /><circle r="10" opacity=".4" />
        <circle className="reading-groove" r="11.5" strokeDasharray="2 11 5 18.13" />
        <path fill="currentColor" stroke="none" d={isMuted ? 'M-3-5L5 0L-3 5Z' : status === 'loading' ? 'M-4-4H4V4H-4Z' : 'M-4-5H-1V5H-4ZM1-5H4V5H1Z'} />
      </svg>
      <span>{name}</span>
    </button>
  );
}

export function StudioDetails({ project, settings, onSettings, positions, index, count, onClose, onSelect, onExplore, bookmark, language: locale, onLanguage }: StudioDetailsProps) {
  const [preview, setPreview] = useState<string>();
  const [turned, setTurned] = useState(false);
  const [studies, setStudies] = useState<typeof import('../../data/plateStudies')['plateStudies']>();
  const note = studies?.[project.id];
  const art = studioStories[project.id]?.object;
  const story = studioStories[project.id]?.[locale];

  function turnPlate() {
    // Keep the print and its original caption available offline.
    if (!turned && !studies) void import('../../data/plateStudies')
      .then(module => setStudies(module.plateStudies)).catch(() => {});
    setTurned(!turned);
  }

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

  const { record, current, jump, holdLine } = useReadingPlace(contentRef, project.id, locale, positions, bookmark);
  const sections: [string, string][] = [
    ['cover', zh ? '封面与引言' : 'Cover & introduction'],
  ];
  if (project.readings) sections.push(['essays', zh ? '文章选读' : 'Selected reading']);
  if (story) sections.push(['approach', zh ? '设计与技术' : 'The approach'], ['outcome', zh ? '使用体验' : 'In use']);
  sections.push(['credits', zh ? '角色、技术与链接' : 'Role, stack & links']);

  useLayoutEffect(() => {
    setPreview(undefined);
    const origin = bookmark && contentRef.current?.querySelector<HTMLButtonElement>(`[data-tech="${bookmark.skillId}"]`);
    if (origin) {
      origin.focus({ preventScroll: true });
      origin.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    } else if (document.activeElement === document.body || document.activeElement === dialogRef.current) {
      closeRef.current?.focus({ preventScroll: true });
    }
  }, [project.id, bookmark, positions]);

  return (
    <dialog ref={dialogRef} className="project-dialog" data-returning={!!bookmark} data-work={project.id} lang={locale} aria-labelledby="project-heading"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="project-spread">
        <header className="project-toolbar">
          <ReadingIndex key={project.id} title={project.title} number={number} count={count} chinese={!!zh}
            items={sections} current={current} jump={jump} />
          <div className="reading-listen">
            <ReadingMusic language={locale} />
            <RoomButton reading />
          </div>
          {story && <ReadingLanguage language={locale} onLanguage={onLanguage} />}
          <button ref={closeRef} type="button" className="project-close" aria-label={zh ? '关闭作品详情' : 'Close project view'} onClick={onClose}>
            <span>{zh ? '关闭' : 'Close'}</span>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M2 2l16 16M2 18 18 2" stroke="currentColor" />
            </svg>
          </button>
        </header>
        <div className="project-scroll" ref={contentRef} tabIndex={0} aria-label={zh ? '项目介绍' : 'Project information'} role="region"
          onScroll={record}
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
            <figure className="project-plate" data-passage="cover" tabIndex={-1} aria-labelledby="project-heading">
              {art && <button className="plate-toggle" type="button" aria-expanded={turned}
                aria-controls="paper-study" onClick={turnPlate}>
                <svg aria-hidden="true" width="19" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                  <path d="M2 5v13h12M5 2v13h8l5-5V2ZM13 15v-5h5M8 6h7M8 9h3" />
                </svg>
                {turned ? (zh ? '返回封面' : 'Cover') : (zh ? '纸雕手记' : 'Paper study')}
              </button>}
              <div className="project-art">
                <CoverImprint id={project.id} />
                <StudioPlate project={project} eager light />
                {project.readings && <JournalCover />}
                <ProjectEngraving id={project.id} />
              </div>
              <figcaption>
                <p className="cover-imprint" lang="en">Rocky Babcock <i /> {project.year}</p>
                <h2 id="project-heading" lang="en"><ProjectTitle text={project.title} /></h2>
                {story && <p className="cover-caption">{story.caption}</p>}
              </figcaption>
              {art && <div className="paper-study" id="paper-study" hidden={!turned}>
                {turned && <>
                  <div className="study-object">
                    <StudioPlate project={project} art={art} eager />
                    {note && <svg className="study-trace" viewBox="0 0 224 224" aria-hidden="true" fill="none" stroke="currentColor">
                      <path d={note.leader} pathLength="1" />
                      <circle cx={note.x} cy={note.y} r="8" />
                      <circle cx={note.x} cy={note.y} r="11" strokeDasharray=".4 2.16" strokeWidth="1.6" />
                    </svg>}
                  </div>
                  <div className="study-note">
                    <span lang="en">{number} <i /> {project.title}</span>
                    <p aria-live="polite">{note?.[locale] ?? (zh ? art.altZh : art.alt)}</p>
                  </div>
                </>}
              </div>}
            </figure>
            <div className="project-copy">
              <p className="studio-kicker">{zh?.category ?? project.category}</p>
              <p className="project-description">{story?.lead ?? project.details.description}</p>
              {project.readings && <Journal readings={project.readings} language={locale} settings={settings} onSettings={onSettings} onTypeset={holdLine} />}
              {story && (
                <div className="project-story">
                  <section tabIndex={-1} data-passage="approach" aria-labelledby="approach-heading">
                    <h3 id="approach-heading"><i aria-hidden="true">I.</i> {zh ? '设计与技术' : 'The approach'}</h3>
                    <p>{story.approach}</p>
                  </section>
                  <section tabIndex={-1} data-passage="outcome" aria-labelledby="outcome-heading">
                    <h3 id="outcome-heading"><i aria-hidden="true">II.</i> {zh ? '使用体验' : 'In use'}</h3>
                    <p>{story.outcome}</p>
                  </section>
                </div>
              )}
              <dl data-passage="credits" tabIndex={-1} aria-label={zh ? '角色与技术' : 'Role and stack'}>
                <div><dt>{zh ? '角色' : 'Role'}</dt><dd>{zh?.roles ?? project.roles.join(' · ')}</dd></div>
                {project.metadata?.stack && (
                  <div>
                    <dt>{zh ? '技术' : 'Stack'}</dt>
                    <dd className="project-stack">
                      {projectStack(project.metadata.stack).map(({ label, skillId }) => (
                        skillId && onExplore ? (
                          <button type="button" key={label} data-tech={skillId}
                            data-origin={bookmark?.skillId === skillId || undefined}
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
                    {zh && text === 'Project repository' ? '项目仓库' : zh && text === 'Source code' ? '源代码' : zh && text === 'GitHub profile' ? 'GitHub 主页' : text} <ExternalMark />
                  </a>
                ))}
              </div>
            </div>
          </article>
        </div>
        <footer className="project-footer">
          <WorkLink project={project} chinese={!!zh} />
          <span aria-hidden="true" className="project-ordinal">{number} / {String(count).padStart(2, '0')}</span>
          <span className="project-context">
            {!preview && <span aria-hidden="true">{sections.find(([id]) => id === current)?.[1]}</span>}
            <span role="status" aria-atomic="true">{preview && (zh ? '查看技能 · ' + preview : 'Explore ' + preview)}</span>
          </span>
          <StudioArrows subject="project" language={locale} previous={() => onSelect(index - 1)} next={() => onSelect(index + 1)}
            atStart={index === 0} atEnd={index === count - 1} />
        </footer>
      </div>
    </dialog>
  );
}
