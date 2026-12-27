export const chapters = [
  { id: 'home', label: 'Home', art: 'garden-estuary-square', en: 'The garden', zh: '水彩花园' },
  { id: 'studio', label: 'Studio', art: 'studio/journal', en: 'Selected works', zh: '作品展厅' },
  { id: 'skills', label: 'Skills', art: 'atlas-globe', en: 'Tools & practice', zh: '能力档案' },
  { id: 'contact', label: 'Contact', art: 'observatory', en: 'Correspondence', zh: '来信与联系' },
] as const;

export function chapterFromHash(hash: string) {
  // A shareable stop within Contact, separate from the four chapter numbers.
  if (hash === '#elsewhere') return 'elsewhere';
  return chapters.find(chapter => hash === '#' + chapter.id)?.id;
}
