import { createContext, useContext, useLayoutEffect, useMemo, useState, type PropsWithChildren } from 'react';
import type { LetterLocale } from '../data/site/correspondence';
import { resolveLanguage } from '../data/site/reading';

const key = 'rb_reading_language';
type ReadingState = readonly [LetterLocale, (next: LetterLocale) => void];
const Reading = createContext<ReadingState | null>(null);

function initialLanguage(): LetterLocale {
  if (typeof window === 'undefined') return 'en';
  let saved = null;
  try { saved = localStorage.getItem(key); } catch { /* Storage can be disabled. */ }
  if (!saved) {
    try { saved = sessionStorage.getItem(key); } catch { /* Use the browser locale. */ }
  }
  return resolveLanguage(new URLSearchParams(location.search).get('lang'), saved, navigator.language);
}

export function ReadingLanguageProvider({ children }: PropsWithChildren) {
  const [language, setLanguage] = useState(initialLanguage);
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.title = language === 'zh-CN' ? 'Rocky Babcock · 个人作品集' : 'Rocky Babcock — Portfolio';
  }, [language]);

  const state = useMemo<ReadingState>(() => [language, next => {
    // Opening a shared link or following a work to Skills must not silently
    // overwrite the reader's preference for future visits.
    if (next === language) return;
    setLanguage(next);
    try { localStorage.setItem(key, next); } catch {
      try { sessionStorage.setItem(key, next); } catch { /* In-memory switching still works. */ }
    }
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', next === 'zh-CN' ? 'zh' : 'en');
      try { history.replaceState(history.state, '', url); } catch { /* Embedded preview. */ }
    }
  }], [language]);
  return <Reading.Provider value={state}>{children}</Reading.Provider>;
}

export function useReadingLanguage(): ReadingState {
  const shared = useContext(Reading);
  const local = useState<LetterLocale>('en');
  return shared ?? local;
}
