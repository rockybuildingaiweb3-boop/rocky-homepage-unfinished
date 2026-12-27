import { createContext, useContext } from 'react';
import type { AtlasPath } from '../../features/skills/atlasPaths';
import { SKILLS_DATA } from '../../data/skills';

interface Reading {
  chinese: boolean;
  changeLanguage: (chinese: boolean) => void;
  path: AtlasPath | null;
  openWork?: (id: string) => void;
  go: (step: number) => void;
}
export const AtlasReader = createContext<Reading | null>(null);

export function PathBookmark({ id }: { id: string }) {
  const reader = useContext(AtlasReader);
  if (!reader?.path) return null;
  const { path, go, chinese } = reader;
  const index = path.steps.indexOf(id);
  if (index < 0) return null;
  const next = SKILLS_DATA.find(s => s.id === path.steps[index + 1]);
  return (
    <nav className="atlas-bookmark" aria-label={chinese ? path.zh : path.title}>
      <button type="button" onClick={() => go(index - 1)} disabled={index === 0}
        aria-label={chinese ? '上一步' : 'Previous step'}>←</button>
      <span>{chinese ? path.zh : path.title} · {index + 1}/{path.steps.length}</span>
      <button type="button" onClick={() => go(index + 1)}>
        {next ? (chinese ? next.note?.label ?? next.name : next.name) : (chinese ? '完成' : 'Finish')} →
      </button>
    </nav>
  );
}
