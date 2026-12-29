/** Never forward a draft, campaign tags, a reading position or another work. */
export function workAddress(source: string, id: string, chinese: boolean) {
  const url = new URL(source);
  url.search = new URLSearchParams({ lang: chinese ? 'zh' : 'en', work: id }).toString();
  url.hash = 'studio';
  return url.href;
}

export function linkedWork(source: string, works: readonly { id: string }[]) {
  const url = new URL(source);
  if (url.hash !== '#studio') return -1;
  const id = url.searchParams.get('work');
  return works.findIndex(work => work.id === id);
}
