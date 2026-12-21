import { useLayoutEffect, useRef, useState } from 'react';
import { searchSkills } from '../../features/skills/skillIndex';
import { CelestialDial } from '../ceremony/CelestialDial';
import { TechLogo } from './TechLogo';

interface SkillIndexProps {
  onSelect: (id: string) => void;
  onClose: () => void;
}

export function SkillIndex({ onSelect, onClose }: SkillIndexProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const groups = searchSkills(query);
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
          <h3 id="atlas-title">technology <em>index</em></h3>
          <button type="button" className="orbit-round" aria-label="Close technology index" onClick={onClose}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M3 17 17 3" /></svg>
          </button>
        </header>
        <div className="atlas-field">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></svg>
          <input ref={input} aria-label="Search technologies or disciplines" type="search" value={query}
            placeholder="Search by name or discipline" autoComplete="off" spellCheck={false}
            onChange={event => {
              setQuery(event.currentTarget.value);
              if (list.current) list.current.scrollTop = 0;
            }}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === 'Enter' && count === 1) {
                // Consume Enter before selection moves focus to the detail's close button.
                event.preventDefault();
                onSelect(groups[0].skills[0].id);
              }
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                list.current?.querySelector('button')?.focus();
              }
            }} />
          <span role="status">{count} <span className="sr-only">technologies</span></span>
        </div>
        <div ref={list} className="atlas-entries">
          {groups.map(({ category, skills }) => (
            <section key={category.id} aria-label={category.title}>
              <h4>{category.number} &nbsp; / &nbsp; {category.title}</h4>
              <div>
                {skills.map(skill => (
                  <button key={skill.id} type="button" aria-label={skill.name} onClick={() => onSelect(skill.id)}>
                    <TechLogo id={skill.id} name={skill.name} size={20} />
                    {skill.name}
                  </button>
                ))}
              </div>
            </section>
          ))}
          {!count && <p>No matches. Try a technology like React or a discipline like Frontend.</p>}
        </div>
      </div>
    </dialog>
  );
}
