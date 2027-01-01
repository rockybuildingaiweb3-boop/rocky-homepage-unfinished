import { ATLAS_PATHS } from '../../features/skills/atlasPaths';
import type { RefObject } from 'react';
import { AI_TOPICS } from '../../data/aiAtlas';
import { ENGINEERING_TOOLS, SKILLS_DATA } from '../../data/skills';
import { searchIndex, type Collection } from '../../features/skills/skillIndex';
import { CelestialDial } from '../ceremony/CelestialDial';
import { SkillSearch, resultButtons, type SkillIndexProps, type IndexPlace } from './SkillSearch';

// Reuse the same fingerprinted file as the orbit without waiting for its JS.
declare const __EXTERNAL_MARKS__: Record<string, string>;

function AtlasHorizon() {
  return (
    <svg className="atlas-horizon" viewBox="0 0 360 108" fill="none" stroke="currentColor" strokeWidth=".8" aria-hidden="true">
      <path d="M3 91Q65 75 105 87T190 79Q244 62 274 73T360 65M22 99Q80 79 129 92T226 83Q281 71 345 81" opacity=".44" />
      <path d="M71 81A139 139 0 0 1 315 73M53 69A158 158 0 0 1 333 65" strokeDasharray="1 4" opacity=".65" />
      <path d="M21 84Q162 112 302 6M82 7Q198 94 337 83" opacity=".45" />
      <g fill="#15152c">
        <path d="M183 83V62h57v10m-51-10a22.5 22.5 0 0 1 45 0Z" />
        <path d="M185 66h53m-41-4a15 23 0 0 1 29 0m-18 0q0-21 4-22l4 22M212 40V26m-4 6h8m-25 39v9m9-9v6m10-6v4m10-4v3m10-3v2" />
      </g>
      <path d="M146 16q1 12 8 12-7 0-8 12-1-12-8-12 7 0 8-12M262 28q1 7 5 7-4 0-5 7-1-7-5-7 4 0 5-7" fill="currentColor" />
      <circle cx="107" cy="53" r="2" /><circle cx="280" cy="21" r="3.5" />
    </svg>
  );
}

function Results({ Logo, onSelect, onPractice, onFilter, onFollow, useChinese: chinese,
  found, list, input, query, collection, setCollection, recover }: SkillIndexProps & IndexPlace & {
  found: ReturnType<typeof searchIndex>;
  list: RefObject<HTMLDivElement | null>;
  input: RefObject<HTMLInputElement | null>;
  setCollection: (collection: Collection) => void;
  recover: () => void;
}) {
  const { groups, matches, count, elsewhere, exact, suggestion } = found;
  const single = count === 1 && query.trim().length > 0;
  const practice = matches.length > 0 && <section>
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
  </section>;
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
        {!exact && practice}
        {groups.map(({ category, skills }) => (
          <section key={category.id} data-shelf={!query.trim() || undefined} aria-label={chinese ? category.zh : category.title}>
            <h4><button className="index-filter" type="button" onClick={() => onFilter(category.id)}>
              {chinese ? category.zh : category.title} <span aria-hidden="true">→</span>
            </button>
              <small aria-hidden="true">{String(skills.length).padStart(2, '0')}</small>
            </h4>
            <div>
              {skills.map(skill => (single || skill === exact) ? (
                <button type="button" className="atlas-result" data-result={skill.id} key={skill.id} onClick={() => select(skill.id)}>
                  <strong>
                    {chinese && skill.note ? skill.note.label : skill.name}
                    {chinese && skill.note && <em lang="en">{skill.name}</em>}
                  </strong>
                  <span>{chinese ? skill.note?.zh ?? skill.insightZh ?? skill.insight : skill.insight}</span>
                  <small>{chinese ? '查看技能' : 'Explore skill'} <kbd aria-hidden="true">↵</kbd></small>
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
                <button key={skill.id} data-result={skill.id} type="button" aria-label={chinese && skill.note ? skill.note.label + ' · ' + skill.name : skill.name} onClick={() => select(skill.id)}>
                  {Logo ? <Logo id={skill.id} name={skill.name} size={20} /> : <i className="mark-space" aria-hidden="true" />}
                  {chinese && skill.note ? skill.note.label : skill.name}
                </button>
              ))}
            </div>
          </section>
        ))}
        {exact && practice}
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
              {elsewhere ? (chinese ? '查看全部匹配项' : 'Show all matches')
                : suggestion ? (chinese ? `你想找的是「${suggestion.name}」吗？` : `Did you mean ${suggestion.name}?`)
                : (chinese ? '清空搜索' : 'Clear search')}
              <span aria-hidden="true">↵</span>
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export const indexSource = { searchIndex, Results, AtlasHorizon };

export function SkillIndex(props: SkillIndexProps) {
  return <SkillSearch {...props} source={indexSource} />;
}
