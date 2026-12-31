import { ATLAS_PATHS } from '../../features/skills/atlasPaths';
import type { RefObject } from 'react';
import { AI_TOPICS } from '../../data/aiAtlas';
import { ENGINEERING_TOOLS, SKILLS_DATA } from '../../data/skills';
import { searchIndex, type Collection } from '../../features/skills/skillIndex';
import { CelestialDial } from '../ceremony/CelestialDial';
import { SkillSearch, resultButtons, type SkillIndexProps, type IndexPlace } from './SkillSearch';

// Reuse the same fingerprinted file as the orbit without waiting for its JS.
declare const __EXTERNAL_MARKS__: Record<string, string>;

function Results({ Logo, onSelect, onPractice, onFilter, onFollow, useChinese: chinese,
  found, list, input, query, collection, setCollection, recover }: SkillIndexProps & IndexPlace & {
  found: ReturnType<typeof searchIndex>;
  list: RefObject<HTMLDivElement | null>;
  input: RefObject<HTMLInputElement | null>;
  setCollection: (collection: Collection) => void;
  recover: () => void;
}) {
  const { groups, matches, count, elsewhere } = found;
  const single = count === 1 && query.trim().length > 0;
  const select = (id: string) => onSelect(id, chinese);
  return (
    <>
      <div className="atlas-collections">
        {([['all', 'All', SKILLS_DATA.length], ['ai', 'AI', AI_TOPICS.length],
          ['engineering', 'Engineering', ENGINEERING_TOOLS.length]] as const).map(([id, label, size]) =>
          <button key={id} type="button" aria-pressed={collection === id} onClick={() => {
            setCollection(id);
            if (list.current) list.current.scrollTop = 0;
          }}>{chinese ? ({ all:'全部', ai:'AI', engineering:'工程' } as const)[id] : label} {id !== 'all' && <small>{size}</small>}</button>)}
      </div>
      <div ref={list} className="atlas-entries" onKeyDown={event => {
        if (event.nativeEvent.isComposing || event.altKey || event.metaKey || event.ctrlKey) return;
        if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
        const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(resultButtons));
        const index = buttons.indexOf(event.target as HTMLButtonElement);
        if (index < 0) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
          : index + (event.key === 'ArrowUp' ? -1 : 1);
        if (next < 0) input.current?.focus({ preventScroll: true });
        else buttons[next]?.focus();
      }}>
        {collection === 'all' && !query.trim() && (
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
          <section key={category.id} data-shelf={!query.trim() || undefined} aria-label={chinese ? category.zh : category.title}>
            <h4><button className="index-filter" type="button" onClick={() => onFilter(category.id)}>
              {chinese ? category.zh : category.title} <span aria-hidden="true">→</span>
            </button>
              <small aria-hidden="true">{String(skills.length).padStart(2, '0')}</small>
            </h4>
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
                    ) : Logo ? <Logo id={skill.id} name={skill.name} size={52} /> :
                      <span className="atlas-initial">{skill.name.charAt(0)}</span>}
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
    </>
  );
}

export const indexSource = { searchIndex, Results };

export function SkillIndex(props: SkillIndexProps) {
  return <SkillSearch {...props} source={indexSource} />;
}
