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

// Build these keys once in the deferred catalogue, never in a keystroke.
const fields = (values: (string | undefined)[]) => values.map(value => normalize(value ?? '')).filter(Boolean);
const records = new Map(SKILLS_DATA.map(skill => {
  const names = fields([skill.name, skill.id, skill.note?.label]);
  return [skill, { names, keys: [...names, ...fields([skill.note?.aliases])] }];
}));
const entries = disciplines.map(category => ({
  category,
  labels: fields([category.title, category.label, category.zh]),
  words: fields([category.title, category.label].join(' ').split(/[^a-z0-9]+/i)),
  skills: SKILLS_DATA.filter(skill => skill.categoryId === category.id)
    .sort((a, b) => a.name.localeCompare(b.name, 'en')),
}));

export type Collection = 'all' | 'ai' | 'engineering';

export function searchSkills(query: string, collection: Collection = 'all') {
  const key = normalize(query);
  if (query.trim() && !key) return [];
  const parts = fields(query.trim().split(/\s+/));
  const ai = key === 'ai' || key === '人工智能';
  return entries.flatMap(({ category, skills, labels, words }) => {
    if (collection !== 'all' && collection !== category.collection) return [];
    if (ai) return category.collection === 'ai' ? [{ category, skills }] : [];
    // "RAG" is a subject. It should not select the whole StoRAGe shelf.
    const discipline = (term: string) => labels.some(s => s.startsWith(term) ||
      (!/^[a-z0-9]{1,3}$/.test(term) && s.includes(term))) || words.includes(term);
    const result = !key || discipline(key) ? skills : skills.filter(skill => {
      const { keys } = records.get(skill)!;
      const has = (term: string) => keys.some(s => s.includes(term));
      return has(key) || (parts.length > 1 && parts.every(t => has(t) || discipline(t)));
    });
    return result.length ? [{ category, skills: result }] : [];
  });
}

// Offer a single correction for a missed, extra, replaced or transposed letter.
// Ambiguous guesses stay empty. Never silently change a search.
function correction(key: string, collection: Collection) {
  if (!/^[a-z0-9]{4,40}$/.test(key)) return;
  const nearby = (name: string) => {
    if (Math.abs(name.length - key.length) > 1) return false;
    let i = 0;
    while (i < key.length && key[i] === name[i]) i++;
    if (key.length > name.length) return key.slice(i + 1) === name.slice(i);
    if (key.length < name.length) return key.slice(i) === name.slice(i + 1);
    return key.slice(i + 1) === name.slice(i + 1) ||
      (key[i] === name[i + 1] && key[i + 1] === name[i] && key.slice(i + 2) === name.slice(i + 2));
  };
  const guesses = entries.flatMap(({ category, skills }) =>
    collection === 'all' || collection === category.collection ? skills.filter(skill =>
      records.get(skill)!.names.some(nearby)) : []);
  return guesses.length === 1 ? guesses[0] : undefined;
}

export function searchIndex(query: string, collection: Collection) {
  const key = normalize(query);
  const groups = searchSkills(query, collection);
  const practice = () => key === 'ai' || key === '人工智能'
    ? searchPractice('AI').filter(({ practice, entry }) => /\bAI\b/.test(practice.name + ' ' + entry.title))
    : searchPractice(query);
  const matches = collection === 'all' && key ? practice() : [];
  const count = groups.reduce((sum, group) => sum + group.skills.length, matches.length);
  const elsewhere = count || collection === 'all' || !key ? 0 :
    searchSkills(query).reduce((sum, group) => sum + group.skills.length, practice().length);
  const hits = key ? groups.flatMap(group => group.skills.filter(s => records.get(s)!.names.includes(key))) : [];
  const exact = hits.length === 1 ? hits[0] : undefined;
  if (exact) {
    const index = groups.findIndex(group => group.category.id === exact.categoryId);
    const [first] = groups.splice(index, 1);
    groups.unshift({ ...first, skills: [exact, ...first.skills.filter(s => s !== exact)] });
  }
  const suggestion = !count && !elsewhere ? correction(key, collection) : undefined;
  return { groups, matches, count, elsewhere, exact, suggestion };
}
