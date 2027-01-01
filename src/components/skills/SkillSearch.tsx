import { createPortal } from 'react-dom';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { Collection } from '../../features/skills/skillIndex';
import type { AtlasPath } from '../../features/skills/atlasPaths';
import type { TechLogo } from './TechLogo';
import type { indexSource } from './SkillIndex';

export interface IndexPlace { query: string; collection: Collection; resume?: string }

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

// The native shell is available before React on a direct #skills visit.
// Render the catalogue into it without replacing the visitor's input.
export function SkillSearch({ source, unavailable, place, ...actions }: SkillIndexProps & {
  source?: typeof indexSource;
  unavailable?: boolean;
  place?: RefObject<IndexPlace>;
}) {
  const { useChinese: chinese, onClose, onPractice, onSelect } = actions;
  const sheet = document.querySelector<HTMLDialogElement>('#atlas-sheet')!;
  const field = sheet.querySelector<HTMLInputElement>('input')!;
  const input = useRef(field);
  const list = useRef<HTMLDivElement>(null);
  const [resume] = useState(place?.current.resume);
  const [query, setQuery] = useState(place?.current.query ?? '');
  const [collection, setCollection] = useState<Collection>(place?.current.collection ?? 'all');
  const found = source?.searchIndex(query, collection);

  const update = (value: string) => {
    setQuery(value);
    if (list.current) list.current.scrollTop = 0;
  };
  const replace = (value: string) => {
    field.value = value;
    update(value);
    field.focus({ preventScroll: true });
  };
  const recover = () => {
    if (found?.elsewhere) setCollection('all');
    replace(found?.elsewhere ? query : found?.suggestion?.name ?? '');
  };

  useLayoutEffect(() => {
    if (place) place.current = { query, collection };
  }, [query, collection, place]);

  useLayoutEffect(() => {
    sheet.lang = chinese ? 'zh-CN' : 'en';
    sheet.querySelector('header button')!.setAttribute('aria-label', chinese ? '关闭技能索引' : 'Close technology index');
    field.placeholder = chinese ? '搜索技能或方向，如「智能体」' : 'Search skills or disciplines';
    field.setAttribute('aria-label', chinese ? '搜索技术或专业方向' : 'Search technologies or disciplines');
  }, [chinese, sheet, field]);

  useLayoutEffect(() => {
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    sheet.querySelector('.atlas-start')?.remove();
    if (!sheet.open) {
      field.value = place?.current.query ?? '';
      sheet.showModal();
      const result = resume && list.current?.querySelector<HTMLButtonElement>(`[data-result="${resume}"]`);
      if (result) {
        result.focus({ preventScroll: true });
        result.scrollIntoView({ block: 'center', behavior: 'instant' });
      } else {
        field.focus({ preventScroll: true });
        field.select();
      }
    } else {
      // A last native input event may have landed during the render.
      setQuery(field.value);
    }
    return () => {
      sheet.close();
      document.documentElement.style.overflow = previous;
    };
  }, [resume, sheet, field, place]);

  useLayoutEffect(() => {
    const change = () => update(field.value);
    const keydown = (event: KeyboardEvent) => {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (!found) return;
      const { count, matches, groups, exact } = found;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        list.current?.querySelector<HTMLButtonElement>(resultButtons)?.focus();
      } else if (event.key === 'Enter' && (exact || count <= 1)) {
        event.preventDefault();
        if (!count) recover();
        else if (exact) onSelect(exact.id, chinese);
        else if (matches.length) onPractice(matches[0].practice.id, matches[0].index, chinese);
        else onSelect(groups[0].skills[0].id, chinese);
      }
    };
    const dismiss = (event: MouseEvent) => {
      if (event.target === sheet || (event.target as Element).closest('header button')) onClose();
    };
    field.addEventListener('input', change);
    field.addEventListener('keydown', keydown);
    sheet.addEventListener('cancel', onClose);
    sheet.addEventListener('click', dismiss);
    return () => {
      field.removeEventListener('input', change);
      field.removeEventListener('keydown', keydown);
      sheet.removeEventListener('cancel', onClose);
      sheet.removeEventListener('click', dismiss);
    };
  });

  return createPortal(
    <>
      {source && <source.AtlasHorizon />}
      {createPortal(<>
        {query && <button className="atlas-clear" type="button" aria-label={chinese ? '清空搜索' : 'Clear search'}
          onClick={() => replace('')}>×</button>}
        {found && <span role="status">{found.count} <span className="sr-only">{chinese ? '项结果' : 'entries'}</span></span>}
      </>, field.parentElement!)}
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
    </>, sheet.querySelector('.atlas-page')!
  );
}
