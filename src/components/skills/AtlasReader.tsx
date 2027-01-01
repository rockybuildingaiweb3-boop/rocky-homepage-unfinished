import { createContext, useContext } from 'react';
import { ATLAS_PATHS, type AtlasPath } from '../../features/skills/atlasPaths';
import { SKILLS_DATA } from '../../data/skills';

interface Reading {
  chinese: boolean;
  changeLanguage: (chinese: boolean) => void;
  path: AtlasPath | null;
  back?: React.ReactNode;
  openWork?: (id: string) => void;
  go: (step: number) => void;
  join?: (route: AtlasPath) => void;
}
export const AtlasReader = createContext<Reading | null>(null);

export function PathBookmark({ id }: { id: string }) {
  const reader = useContext(AtlasReader);
  if (!reader) return null;
  if (!reader.path) {
    const route = ATLAS_PATHS.find(route => route.steps.includes(id));
    if (!route || !reader.join) return null;
    return (
      <button type="button" className="atlas-join" onClick={() => reader.join?.(route)}>
        <small>{reader.chinese ? '加入路线' : 'Join path'}</small>
        {reader.chinese ? route.zh : route.title} <span aria-hidden="true">→</span>
      </button>
    );
  }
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
