import { ATLAS_PATHS, type AtlasPath } from '../../features/skills/atlasPaths';
import { useLayoutEffect, useRef, useState } from 'react';
import { AI_TOPICS } from '../../data/aiAtlas';
import { ENGINEERING_TOOLS, SKILLS_DATA } from '../../data/skills';
import { searchIndex, type Collection } from '../../features/skills/skillIndex';
import { CelestialDial } from '../ceremony/CelestialDial';
import type { TechLogo } from './TechLogo';

// Reuse the same fingerprinted file as the orbit without waiting for its JS.
declare const __EXTERNAL_MARKS__: Record<string, string>;

interface SkillIndexProps {
  Logo?: typeof TechLogo;
  useChinese: boolean;
  onFollow: (path: AtlasPath) => void;
  onFilter: (id: string) => void;
  onPractice: (id: string, entry: number, chinese: boolean) => void;
  onSelect: (id: string, chinese: boolean) => void;
  onClose: () => void;
}

export function SkillIndex({ Logo, onSelect, onClose, onPractice, onFilter, onFollow, useChinese }: SkillIndexProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState<Collection>('all');
  const chinese = useChinese;
  const { groups, matches, count, elsewhere } = searchIndex(query, collection);
  const single = count === 1 && query.trim().length > 0;
  const select = (id: string) => onSelect(id, chinese);
  const recover = () => {
    if (elsewhere) setCollection('all');
    else setQuery('');
    if (list.current) list.current.scrollTop = 0;
    input.current?.focus({ preventScroll: true });
  };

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
              if (!count && event.key === 'Enter') {
                event.preventDefault();
                recover();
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
                list.current?.querySelector<HTMLButtonElement>('section > div button, .atlas-empty button')?.focus();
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
              <button type="button" key={practice.id + index} onClick={() => onPractice(practice.id, index, chinese)}
                className={single ? 'atlas-result' : undefined}>
                {single ? <>
                  <strong>{chinese ? entry.cn : entry.title}</strong>
                  <span>{chinese ? entry.zh : entry.en}</span>
                  <small>{chinese ? practice.cn : practice.name} ↗</small>
                </> : (chinese ? entry.cn : entry.title)}
              </button>
            ))}</div>
          </section>}
          {groups.map(({ category, skills }) => (
            <section key={category.id} aria-label={chinese ? category.zh : category.title}>
              <h4><button className="index-filter" type="button" onClick={() => onFilter(category.id)}>
                {chinese ? category.zh : category.title} <span aria-hidden="true">→</span>
              </button></h4>
              <div>
                {skills.map(skill => single ? (
                  <button type="button" className="atlas-result" key={skill.id} onClick={() => select(skill.id)}>
                    <strong>
                      {chinese && skill.note ? skill.note.label : skill.name}
                      {chinese && skill.note && <em lang="en">{skill.name}</em>}
                    </strong>
                    <span>{chinese ? skill.note?.zh ?? skill.insightZh ?? skill.insight : skill.insight}</span>
                    <small>{chinese ? '查看技能' : 'Explore skill'} ↗</small>
                    <i className="atlas-medallion" aria-hidden="true">
                      <CelestialDial />
                      {__EXTERNAL_MARKS__[skill.id] ? (
                        <span className="atlas-emblem">
                          <img src={__EXTERNAL_MARKS__[skill.id]} alt="" width="52" height="52"
                            fetchPriority="high" decoding="async" draggable={false}
                            onError={event => { event.currentTarget.style.visibility = 'hidden'; }} />
                        </span>
                      ) : Logo && <Logo id={skill.id} name={skill.name} size={52} />}
                    </i>
                  </button>
                ) : (
                  <button key={skill.id} type="button" aria-label={chinese && skill.note ? skill.note.label + ' · ' + skill.name : skill.name} onClick={() => select(skill.id)}>
                    {Logo ? <Logo id={skill.id} name={skill.name} size={20} /> : <i className="mark-space" aria-hidden="true" />}
                    {chinese && skill.note ? skill.note.label : skill.name}
                  </button>
                ))}
              </div>
            </section>
          ))}
          {!count && (
            <div className="atlas-empty">
              <svg width="106" height="54" viewBox="0 0 106 54" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M2 39L24 22L51 32L69 7L102 20" strokeDasharray="2 3" />
                <circle cx="24" cy="22" r="3" /><circle cx="69" cy="7" r="4" />
                <path d="M51 17Q52 31 62 32Q52 33 51 47Q50 33 40 32Q50 31 51 17Z" fill="currentColor" />
              </svg>
              <p role="status">{elsewhere
                ? (chinese ? `其他分类中有 ${elsewhere} 项匹配` : `${elsewhere} ${elsewhere === 1 ? 'match' : 'matches'} in other collections`)
                : (chinese ? '没有找到匹配的条目' : 'No matching entries')}</p>
              <button type="button" onClick={recover}>
                {elsewhere ? (chinese ? '查看全部匹配项' : 'Show all matches') : (chinese ? '清空搜索' : 'Clear search')}
                <span aria-hidden="true">↵</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
