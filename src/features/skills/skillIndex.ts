import { SKILLS_DATA, SKILL_CATEGORIES } from '../../data/skills';

const shortNames: Record<string, string> = {
  frontend: 'Frontend',
  graphics: 'Spatial & 3D',
  backend: 'Backend',
  data: 'Data & Infra',
  web3: 'Web3',
  models: 'AI Models',
  agents: 'AI Agents',
  rag: 'RAG & Vector',
};

export const disciplines = SKILL_CATEGORIES.map(category => ({
  ...category,
  label: shortNames[category.id] ?? category.title,
}));

// Keep display names intact, but allow searches like "next js" and "erc4337".
const normalize = (term: string) => term.toLowerCase().replace(/[^a-z0-9]/g, '');

const entries = disciplines.map(category => ({
  category,
  skills: SKILLS_DATA.filter(skill => skill.categoryId === category.id)
    .sort((a, b) => a.name.localeCompare(b.name, 'en')),
}));

export function searchSkills(query: string) {
  const key = normalize(query);
  if (!query.trim()) return entries;
  if (!key) return [];
  return entries.map(({ category, skills }) => ({
    category,
    skills: [category.title, category.label].some(label => normalize(label).includes(key))
      ? skills
      : skills.filter(skill => [skill.name, skill.id].some(term => normalize(term).includes(key))),
  })).filter(group => group.skills.length > 0);
}
