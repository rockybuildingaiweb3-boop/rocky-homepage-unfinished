import { useEffect, useRef } from 'react';
import { disciplines } from '../../features/skills/skillIndex';

function filtersFor(selected: string | null) {
  const tools = disciplines.some(item => item.id === selected && !item.zh);
  return [
    { id: null, number: '', label: 'All' },
    ...disciplines.filter(item => Boolean(item.zh) !== tools),
  ];
}

interface OrbitNavigationProps {
  selected: string | null;
  onSelect: (id: string | null) => void;
  reduced: boolean;
}

export function OrbitNavigation({ selected, onSelect, reduced }: OrbitNavigationProps) {
  const filters = filtersFor(selected);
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
  }, [selected, reduced]);

  return (
    <nav ref={rail} className="orbit-rail" aria-label="Technology disciplines">
      {filters.map(({ id, number, label }, index) => (
        <button key={label} type="button" aria-pressed={id === selected}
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
