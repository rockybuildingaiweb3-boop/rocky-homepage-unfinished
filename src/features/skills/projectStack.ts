import { SKILLS_DATA } from '../../data/skills';

export interface ProjectVisit {
  title: string;
  language?: 'en' | 'zh-CN';
  skillId: string;
  reopen: () => void;
}

// Deliberately match whole labels. For example, Vector DB is a family, not
// evidence that a project used one particular database from the catalogue.
const catalogue = new Map(SKILLS_DATA.map(skill => [skill.name.toLowerCase(), skill.id]));
catalogue.set('react 19', 'react');
catalogue.set('tailwind', 'tailwindcss');

export function projectStack(stack: string) {
  return stack.split(',').map(label => label.trim()).filter(Boolean)
    .map(label => ({ label, skillId: catalogue.get(label.toLowerCase()) }));
}
