import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';
import type { LetterLocale } from '../data/site/correspondence';

const key = 'rb_reading_language';
type ReadingState = readonly [LetterLocale, (next: LetterLocale) => void];
const Reading = createContext<ReadingState | null>(null);

function initialLanguage(): LetterLocale {
  try {
    return sessionStorage.getItem(key) === 'zh-CN' ? 'zh-CN' : 'en';
  } catch {
    return 'en';
  }
}

export function ReadingLanguageProvider({ children }: PropsWithChildren) {
  const [language, setLanguage] = useState(initialLanguage);
  const state = useMemo<ReadingState>(() => [language, next => {
    setLanguage(next);
    try { sessionStorage.setItem(key, next); } catch { /* Private tabs can still switch. */ }
  }], [language]);
  return <Reading.Provider value={state}>{children}</Reading.Provider>;
}

export function useReadingLanguage(): ReadingState {
  const shared = useContext(Reading);
  // Sections can also be mounted on their own.
  const local = useState<LetterLocale>('en');
  return shared ?? local;
}
