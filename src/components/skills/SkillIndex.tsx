import { ATLAS_PATHS, type AtlasPath } from '../../features/skills/atlasPaths';
import { searchPractice } from '../../data/practice';
import { useLayoutEffect, useRef, useState } from 'react';
import { AI_TOPICS } from '../../data/aiAtlas';
import { ENGINEERING_TOOLS, SKILLS_DATA } from '../../data/skills';
import { searchSkills, type Collection } from '../../features/skills/skillIndex';
import { CelestialDial } from '../ceremony/CelestialDial';
import { TechLogo } from './TechLogo';

interface SkillIndexProps {
  useChinese: boolean;
  onFollow: (path: AtlasPath) => void;
  onFilter: (id: string) => void;
  onPractice: (id: string, entry: number, chinese: boolean) => void;
  onSelect: (id: string, chinese: boolean) => void;
  onClose: () => void;
}

export function SkillIndex({ onSelect, onClose, onPractice, onFilter, onFollow, useChinese }: SkillIndexProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState<Collection>('all');
  const chinese = useChinese;
  const matches = collection === 'all' && query.trim() ? searchPractice(query) : [];
  const groups = searchSkills(query, collection);
  const select = (id: string) => onSelect(id, chinese);
  const count = groups.reduce((sum, group) => sum + group.skills.length, matches.length);

  useLayoutEffect(() => {
    const element = dialog.current!;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    element.showModal();
    input.current?.focus({ preventScroll: true });
    return () => {
      element.close();
      document.documentElement.style.overflow = previous;
    };
  }, []);

  return (
    <dialog ref={dialog} className="atlas-index" aria-labelledby="atlas-title"
      onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="atlas-page">
        <div className="atlas-seal"><CelestialDial /></div>
        <header>
          <h3 id="atlas-title">{chinese ? '技能索引' : <>Skill <em>index</em></>}</h3>
          <button type="button" className="orbit-round" aria-label={chinese ? '关闭技能索引' : 'Close technology index'} onClick={onClose}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M3 17 17 3" /></svg>
          </button>
        </header>
        <div className="atlas-field">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></svg>
          <input ref={input} aria-label={chinese ? '搜索技术或专业方向' : 'Search technologies or disciplines'} type="search" value={query}
            placeholder={chinese ? '搜索技能或方向，如「智能体」' : 'Search skills or disciplines'} autoComplete="off" spellCheck={false}
            onChange={event => {
              setQuery(event.currentTarget.value);
              if (list.current) list.current.scrollTop = 0;
            }}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === 'Escape') {
                event.preventDefault();
                onClose();
                return;
              }
              if (event.key === 'Enter' && count === 1) {
                // Consume Enter before selection moves focus to the detail's close button.
                event.preventDefault();
                if (matches.length) onPractice(matches[0].practice.id, matches[0].index, chinese);
                else select(groups[0].skills[0].id);
              }
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                list.current?.querySelector<HTMLButtonElement>('section > div button')?.focus();
              }
            }} />
          <span role="status">{count} <span className="sr-only">{chinese ? '项结果' : 'entries'}</span></span>
        </div>
        <div className="atlas-collections">
          {([['all', 'All', SKILLS_DATA.length], ['ai', 'AI', AI_TOPICS.length],
            ['engineering', 'Engineering', ENGINEERING_TOOLS.length]] as const).map(([id, label, size]) =>
            <button key={id} type="button" aria-pressed={collection === id} onClick={() => {
              setCollection(id);
              if (list.current) list.current.scrollTop = 0;
            }}>{chinese ? ({ all:'全部', ai:'AI', engineering:'工程' } as const)[id] : label} {id !== 'all' && <small>{size}</small>}</button>)}
        </div>
        <div ref={list} className="atlas-entries">
          {collection === 'all' && !query && (
            <nav className="atlas-paths" aria-label={chinese ? '实践路线' : 'Guided paths'}>
              <span>{chinese ? '实践路线' : 'Guided paths'}</span>
              {ATLAS_PATHS.map((route, i) => (
                <button key={route.title} type="button" onClick={() => onFollow(route)}>
                  <small aria-hidden="true">{['I','II','III'][i]}</small>
                  {chinese ? route.zh : route.title}
                </button>
              ))}
            </nav>
          )}
          {matches.length > 0 && <section>
            <h4>{chinese ? '能力档案' : 'In practice'}</h4>
            <div>{matches.map(({ practice, entry, index }) => (
              <button type="button" key={practice.id + index} onClick={() => onPractice(practice.id, index, chinese)}>
                {chinese ? entry.cn : entry.title}
              </button>
            ))}</div>
          </section>}
          {groups.map(({ category, skills }) => (
            <section key={category.id} aria-label={chinese ? category.zh : category.title}>
              <h4><button className="index-filter" type="button" onClick={() => onFilter(category.id)}>
                {chinese ? category.zh : category.title} <span aria-hidden="true">→</span>
              </button></h4>
              <div>
                {skills.map(skill => (
                  <button key={skill.id} type="button" aria-label={chinese && skill.note ? skill.note.label + ' · ' + skill.name : skill.name} onClick={() => select(skill.id)}>
                    <TechLogo id={skill.id} name={skill.name} size={20} />
                    {chinese && skill.note ? skill.note.label : skill.name}
                  </button>
                ))}
              </div>
            </section>
          ))}
          {!count && <p>{chinese ? '没有匹配结果。试试「注意力」，或切换到全部条目。' : 'No matches. Try a different collection or a term like PyTorch.'}</p>}
        </div>
      </div>
    </dialog>
  );
}
