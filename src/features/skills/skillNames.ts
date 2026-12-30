import { SKILLS_DATA } from '../../data/skills';

// The gallery needs exact matches, but the essays and relationships can wait
// for the Skills chapter. Vite serializes this projection at build time.
export const skillNames = SKILLS_DATA.map(skill => [skill.name.toLowerCase(), skill.id] as const);
