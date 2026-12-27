import type { LetterLocale } from './correspondence';

export function resolveLanguage(param: string | null, saved: string | null, browser: string): LetterLocale {
  if (param === 'zh' || param === 'zh-CN') return 'zh-CN';
  if (param === 'en') return 'en';
  if (saved === 'en' || saved === 'zh-CN') return saved;
  return /^zh(?:-|$)/i.test(browser) ? 'zh-CN' : 'en';
}

export function readingHref(locale: LetterLocale, chapter: string) {
  return '?lang=' + (locale === 'zh-CN' ? 'zh' : 'en') + '#' + chapter;
}
