import { useEffect, useRef } from 'react';
import { PRACTICE } from '../../data/practice';
import { disciplines } from '../../features/skills/skillIndex';

function filtersFor(selected: string | null, chinese: boolean) {
  const discipline = disciplines.find(item => item.id === selected);
  const choices = discipline
    ? disciplines.filter(item => Boolean(item.zh) === Boolean(discipline.zh))
      .map(item => ({...item, label: chinese && item.zh ? item.zh : item.label}))
    : PRACTICE.map((item, i) => ({ id: item.id, label: chinese ? item.cn : item.label, number: String(i+1).padStart(2,'0') }));
  return [{ id: null, number: '', label: chinese ? '总览' : 'Overview' }, ...choices];
}

interface OrbitNavigationProps {
  selected: string | null;
  onSelect: (id: string | null) => void;
  reduced: boolean;
  chinese: boolean;
}

export function OrbitNavigation({ selected, onSelect, reduced, chinese }: OrbitNavigationProps) {
  const filters = filtersFor(selected, chinese);
  const rail = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = rail.current!;
    const center = () => {
      const active = nav.querySelector<HTMLButtonElement>('[aria-pressed="true"]')!;
      nav.scrollTo({
        left: active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2,
        behavior: reduced ? 'instant' : 'smooth',
      });
    };
    const observer = new ResizeObserver(center);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [selected, reduced, chinese]);

  return (
    <nav ref={rail} className="orbit-rail" aria-label={chinese ? '技能方向' : 'Areas of practice'}>
      {filters.map(({ id, number, label }, index) => (
        <button key={id ?? 'overview'} type="button" aria-pressed={id === selected}
          onClick={() => onSelect(id === selected ? null : id)}
          onKeyDown={event => {
            const last = filters.length - 1;
            const next = {
              Home: 0, End: last,
              ArrowRight: index === last ? 0 : index + 1,
              ArrowLeft: index === 0 ? last : index - 1,
            }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            rail.current?.querySelectorAll('button')[next].focus({ preventScroll: true });
            onSelect(filters[next].id);
          }}>
          {number && <span aria-hidden="true">{number}</span>}{label}
        </button>
      ))}
    </nav>
  );
}
