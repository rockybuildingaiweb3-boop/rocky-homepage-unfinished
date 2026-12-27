import { useEffect, useId, useRef, useState } from 'react';

interface ReadingIndexProps {
  title: string;
  number: string;
  count: number;
  chinese: boolean;
  items: [string, string][];
  current: string;
  jump: (section: string) => void;
}

export function ReadingIndex({ title, number, count, chinese, items, current, jump }: ReadingIndexProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const label = chinese ? '目录' : 'Contents';
  useEffect(() => {
    if (!open) return;
    const dismiss = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss, true);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss, true);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);

  return (
    <div className="leaf-index" ref={root} onKeyDown={event => {
      if (!open) return;
      event.stopPropagation();
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        trigger.current?.focus();
      } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const links = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('nav button'));
        const at = links.indexOf(document.activeElement as HTMLButtonElement);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? links.length - 1
          : event.key === 'ArrowDown' ? (at + 1) % links.length : at <= 0 ? links.length - 1 : at - 1;
        links[next]?.focus();
      }
    }}>
      <button type="button" className="leaf-tab" aria-expanded={open} aria-controls={id} ref={trigger}
        aria-label={chinese ? `第 ${number} 件作品，共 ${count} 件，目录` : `Contents, work ${number} of ${count}`}
        onClick={() => setOpen(!open)}>
        <svg width="17" height="35" preserveAspectRatio="none" viewBox="0 0 18 36" aria-hidden="true">
          <path d="M1 0H17V34L9 28L1 34Z" fill="currentColor" />
          <path d="M3 0V30L9 25.5L15 30V0" fill="none" stroke="#edd1a1" strokeWidth=".6" />
          <path d="M9 8Q9 15 14 15Q9 15 9 22Q9 15 4 15Q9 15 9 8" fill="#ffebbd" />
        </svg>
        <span>{label}</span>
        <small>{number} / {String(count).padStart(2, '0')}</small>
        <svg width="11" height="6" viewBox="0 0 11 6" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M1 1L5.5 5L10 1" />
        </svg>
      </button>
      <nav className="leaf-slip" id={id} hidden={!open} aria-label={label}>
        <p lang="en">{title}</p>
        {items.map(([section, name], index) => (
          <button type="button" key={section} aria-current={current === section ? 'location' : undefined}
            onClick={() => { setOpen(false); jump(section); }}>
            <i aria-hidden="true">{String(index + 1).padStart(2, '0')}</i>{name}
          </button>
        ))}
      </nav>
    </div>
  );
}
