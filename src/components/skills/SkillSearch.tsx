import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { Collection } from '../../features/skills/skillIndex';
import type { AtlasPath } from '../../features/skills/atlasPaths';
import type { TechLogo } from './TechLogo';
import type { indexSource } from './SkillIndex';

export interface IndexPlace { query: string; collection: Collection }

export interface SkillIndexProps {
  Logo?: typeof TechLogo;
  useChinese: boolean;
  onFollow: (path: AtlasPath) => void;
  onFilter: (id: string) => void;
  onPractice: (id: string, entry: number, chinese: boolean) => void;
  onSelect: (id: string, chinese: boolean) => void;
  onClose: () => void;
}

export const resultButtons = 'section > div button, .atlas-empty button';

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

// The real input can take a query as soon as the page responds. Only the
// catalogue knows about the data, paths, illustrations and detailed results.
export function SkillSearch({ source, unavailable, place, ...actions }: SkillIndexProps & {
  source?: typeof indexSource;
  unavailable?: boolean;
  place?: RefObject<IndexPlace>;
}) {
  const { useChinese: chinese, onClose, onPractice, onSelect } = actions;
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(place?.current.query ?? '');
  const [collection, setCollection] = useState<Collection>(place?.current.collection ?? 'all');
  const found = source?.searchIndex(query, collection);
  useLayoutEffect(() => {
    if (place) place.current = { query, collection };
  }, [query, collection, place]);
  const recover = () => {
    if (found?.elsewhere) setCollection('all');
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
    input.current?.select();
    return () => {
      element.close();
      document.documentElement.style.overflow = previous;
    };
  }, []);

  return (
    <dialog ref={dialog} className="atlas-index" aria-labelledby="atlas-title"
      onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="atlas-page">
        <AtlasHorizon />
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
              if (!found) return;
              const { count, matches, groups } = found;
              if (!count && event.key === 'Enter') {
                event.preventDefault();
                recover();
                return;
              }
              if (event.key === 'Enter' && count === 1) {
                // Consume Enter before selection moves focus to the detail's close button.
                event.preventDefault();
                if (matches.length) onPractice(matches[0].practice.id, matches[0].index, chinese);
                else onSelect(groups[0].skills[0].id, chinese);
              }
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                list.current?.querySelector<HTMLButtonElement>(resultButtons)?.focus();
              }
            }} />
          {found && <span role="status">{found.count} <span className="sr-only">{chinese ? '项结果' : 'entries'}</span></span>}
        </div>
        {source && found ? (
          <source.Results {...actions} found={found} list={list} input={input} query={query} collection={collection}
            setCollection={setCollection} recover={recover} />
        ) : (
          <div className="orbit-arrival">
            <p role="status">{unavailable
              ? (chinese ? '技能索引未能载入。' : 'The skill index is unavailable.')
              : (chinese ? '正在载入索引，可以先输入关键词。' : 'Loading the index. You can start typing.')}</p>
            {unavailable && <button type="button" onClick={() => window.location.reload()}>
              {chinese ? '重新加载' : 'Reload page'}
            </button>}
          </div>
        )}
      </div>
    </dialog>
  );
}
