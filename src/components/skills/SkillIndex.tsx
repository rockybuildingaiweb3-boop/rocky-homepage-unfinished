import { useLayoutEffect, useRef, useState } from 'react';
import { AI_TOPICS } from '../../data/aiAtlas';
import { ENGINEERING_TOOLS, SKILLS_DATA } from '../../data/skills';
import { searchSkills, type Collection } from '../../features/skills/skillIndex';
import { CelestialDial } from '../ceremony/CelestialDial';
import { TechLogo } from './TechLogo';

interface SkillIndexProps {
  onSelect: (id: string, chinese: boolean) => void;
  onClose: () => void;
}

export function SkillIndex({ onSelect, onClose }: SkillIndexProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState<Collection>('all');
  const chinese = /[\p{Script=Han}]/u.test(query);
  const groups = searchSkills(query, collection);
  const select = (id: string) => onSelect(id, chinese);
  const count = groups.reduce((sum, group) => sum + group.skills.length, 0);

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
          <h3 id="atlas-title">Field <em>index</em></h3>
          <button type="button" className="orbit-round" aria-label="Close technology index" onClick={onClose}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M3 17 17 3" /></svg>
          </button>
        </header>
        <div className="atlas-field">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></svg>
          <input ref={input} aria-label="Search technologies or disciplines" type="search" value={query}
            placeholder="Search topics · 搜索技术或概念" autoComplete="off" spellCheck={false}
            onChange={event => {
              setQuery(event.currentTarget.value);
              if (list.current) list.current.scrollTop = 0;
            }}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === 'Enter' && count === 1) {
                // Consume Enter before selection moves focus to the detail's close button.
                event.preventDefault();
                select(groups[0].skills[0].id);
              }
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                list.current?.querySelector('button')?.focus();
              }
            }} />
          <span role="status">{count} <span className="sr-only">entries</span></span>
        </div>
        <div className="atlas-collections">
          {([['all', 'All', SKILLS_DATA.length], ['ai', 'AI', AI_TOPICS.length],
            ['engineering', 'Engineering', ENGINEERING_TOOLS.length]] as const).map(([id, label, size]) =>
            <button key={id} type="button" aria-pressed={collection === id} onClick={() => {
              setCollection(id);
              if (list.current) list.current.scrollTop = 0;
            }}>{label} <small>{size}</small></button>)}
        </div>
        <div ref={list} className="atlas-entries">
          {groups.map(({ category, skills }) => (
            <section key={category.id} aria-label={category.title}>
              <h4>{category.number} &nbsp; / &nbsp; {chinese && category.zh ? category.zh : category.title}</h4>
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
