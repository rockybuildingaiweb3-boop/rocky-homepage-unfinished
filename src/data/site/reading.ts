import type { LetterLocale } from './correspondence';

export function resolveLanguage(param: string | null, saved: string | null): LetterLocale {
  if (param === 'zh' || param === 'zh-CN') return 'zh-CN';
  if (param === 'en') return 'en';
  return saved === 'zh-CN' ? 'zh-CN' : 'en';
}

export function readingHref(locale: LetterLocale, chapter: string) {
  return '?lang=' + (locale === 'zh-CN' ? 'zh' : 'en') + '#' + chapter;
}
