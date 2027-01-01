import { useContext, useLayoutEffect, useRef, useState } from 'react';
import { PRACTICE, type Practice } from '../../data/practice';
import { SKILLS_DATA } from '../../data/skills';
import { STUDIO_PROJECTS } from '../../data/studioProjects';
import { studioStories, studioThumbnail } from '../../data/studioStories';
import { AtlasReader } from './AtlasReader';
import type { TechLogo } from './TechLogo';
import { projectStack } from '../../features/skills/projectStack';

const number = (n: number) => String(n + 1).padStart(2, '0');
const projectFor = new Map<string, string[]>();
for (const project of STUDIO_PROJECTS) {
  for (const { skillId } of projectStack(project.metadata?.stack ?? '')) {
    if (!skillId) continue;
    const works = projectFor.get(skillId) ?? [];
    if (!works.includes(project.id)) projectFor.set(skillId, [...works, project.id]);
  }
}

export function WorkReference({ id, skill }: { id?: string; skill?: string }) {
  const reader = useContext(AtlasReader);
  const [index, setIndex] = useState(0);
  const works = id ? [id] : (skill && projectFor.get(skill)) || [];
  const project = STUDIO_PROJECTS.find(p => p.id === works[index]);
  if (!project || !reader?.openWork) return null;
  return (
    <div className="atlas-works">
      <button className="work-reference" type="button" onClick={() => reader.openWork?.(project.id)}>
        <img width="68" height="68" src={studioThumbnail(studioStories[project.id].object)}
          onError={event => { if (event.currentTarget.src.includes('/thumbs/')) event.currentTarget.src = studioStories[project.id].object.src; }} alt="" />
        <span aria-live="polite"><small>{reader.chinese ? '查看作品' : 'View project'}
            {works.length > 1 && ` · ${index + 1}/${works.length}`}</small>{project.title}</span>
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3 21 21 3M6 3h15v15" stroke="currentColor" />
        </svg>
      </button>
      {works.length > 1 && <button className="atlas-cycle" type="button" onClick={() => setIndex((index + 1) % works.length)}
        aria-label={reader.chinese ? '下一件相关作品' : 'Next related project'}>→</button>}
    </div>
  );
}

interface SpreadProps {
  Logo?: typeof TechLogo;
  area: Practice;
  entry: number;
  selectEntry: (index: number) => void;
  selectSkill: (id: string) => void;
}

export function PracticeSpread({ Logo, area, entry, selectEntry, selectSkill }: SpreadProps) {
  const zh = useContext(AtlasReader)?.chinese;
  const current = area.entries[entry];
  const languages = area.id === 'languages';
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const region = ref.current;
    if (!region) return;
    if (document.activeElement === document.body || document.activeElement?.closest('.orbit-browse')) {
      region.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus({ preventScroll: true });
      if (region.getBoundingClientRect().top < 78) region.scrollIntoView({ block: 'start' });
    }
  }, [area]);
  return (
    <div ref={ref} className="practice-spread" data-kind={area.id} lang={zh ? 'zh-CN' : 'en'}>
      <div className="practice-text">
        <div className="practice-no"><i /> {number(PRACTICE.indexOf(area))} / {number(PRACTICE.length-1)}</div>
        <h3>{zh ? area.cn : area.name}</h3>
        <p>{zh ? area.introZh : area.intro}</p>
        {area.project && <WorkReference id={area.project} />}
      </div>
      <div className="practice-list" data-languages={languages}>
        {area.entries.map((item, i) => (
          <div key={item.title} className="practice-line">
            <button type="button" aria-pressed={i === entry} onClick={() => selectEntry(i)}>
              <span>{number(i)}</span>
              {zh ? item.cn : item.title}
              {languages && <small>{i < 3 ? (zh ? '较熟悉' : 'Primary') : (zh ? '基础' : 'Basic')}</small>}
              <i aria-hidden="true">{entry === i ? '✦' : '+'}</i>
            </button>
            {current === item && (
              <div className="practice-note" key={item.title}>
                <p>{zh ? item.zh : item.en}</p>
                {item.skills.map(id => {
                  const skill = SKILLS_DATA.find(s => s.id === id)!;
                  return <button type="button" key={id} onClick={() => selectSkill(id)}>
                    {Logo && <Logo id={skill.id} name={skill.name} size={18} />}{zh && skill.note ? skill.note.label : skill.name}
                  </button>;
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
