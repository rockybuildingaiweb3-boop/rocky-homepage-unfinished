import { searchPractice } from '../../data/practice';
import { AI_CATEGORIES } from '../../data/aiAtlas';
import { SKILLS_DATA, SKILL_CATEGORIES } from '../../data/skills';

const shortNames: Record<string, string> = {
  frontend: 'Frontend', graphics: 'Spatial & 3D', backend: 'Backend', data: 'Data & Infra', web3: 'Web3',
};

export const disciplines = SKILL_CATEGORIES.map(category => ({
  ...category,
  collection: AI_CATEGORIES.some(group => group.id === category.id) ? 'ai' : 'engineering',
  label: category.label ?? shortNames[category.id] ?? category.title,
}));

// Keep punctuation in display names, but treat CJK letters as searchable text.
const normalize = (term: string) => term.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

const entries = disciplines.map(category => ({
  category,
  skills: SKILLS_DATA.filter(skill => skill.categoryId === category.id)
    .sort((a, b) => a.name.localeCompare(b.name, 'en')),
}));

export type Collection = 'all' | 'ai' | 'engineering';

export function searchSkills(query: string, collection: Collection = 'all') {
  const key = normalize(query);
  if (query.trim() && !key) return [];
  return entries.filter(({ category }) => collection === 'all' ||
    collection === category.collection).map(({ category, skills }) => ({
    category,
    skills: !key || [category.title, category.label, category.zh].some(label => label && normalize(label).includes(key))
      ? skills
      : skills.filter(skill => [skill.name, skill.id, skill.note?.label, skill.note?.aliases]
        .some(term => term && normalize(term).includes(key))),
  })).filter(group => group.skills.length > 0);
}

// An empty filtered sheet can be a detour, not a dead end. Only look
// outside the collection when the current search found nothing.
export function searchIndex(query: string, collection: Collection) {
  const groups = searchSkills(query, collection);
  const matches = collection === 'all' && query.trim() ? searchPractice(query) : [];
  const count = groups.reduce((sum, group) => sum + group.skills.length, matches.length);
  const elsewhere = count || collection === 'all' ? 0 :
    searchSkills(query).reduce((sum, group) => sum + group.skills.length, searchPractice(query).length);
  return { groups, matches, count, elsewhere };
}
