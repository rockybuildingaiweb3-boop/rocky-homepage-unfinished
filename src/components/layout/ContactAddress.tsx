import { useEffect, useRef, useState } from 'react';
import { letters, type LetterLocale } from '../../data/site/correspondence';
import { CONTACT_EMAIL } from '../../data/site/siteData';

export function ContactAddress({ language = 'en' }: { language?: LetterLocale }) {
  const t = letters[language];
  const address = useRef<HTMLAnchorElement>(null);
  const [feedback, setFeedback] = useState<'idle' | 'copied' | 'manual'>('idle');
  const timer = useRef<number | undefined>(undefined);

  const request = useRef(0);
  useEffect(() => () => {
    request.current++;
    window.clearTimeout(timer.current);
  }, []);

  async function copyAddress() {
    const id = ++request.current;
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      if (id !== request.current || !address.current) return;
      setFeedback('copied');
    } catch {
      if (id !== request.current || !address.current) return;
      // Keep the mail link usable even in browsers that block clipboard access.
      const range = document.createRange();
      range.selectNodeContents(address.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setFeedback('manual');
    }
    timer.current = window.setTimeout(() => setFeedback('idle'), 3500);
  }

  return (
    <div className="contact-address">
      <a ref={address} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      <button type="button" onClick={copyAddress} title={t.copy} aria-label={language === 'en' ? 'Copy email address' : t.copy}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
          {feedback === 'copied' ? <path d="m4 12 5 5L20 6" /> : (
            <><rect x="8" y="8" width="13" height="13" rx="1" /><path d="M16 6V3H3V16H6" /></>
          )}
        </svg>
        <span>{t.copy}</span>
      </button>
      <span role="status">
        {feedback === 'copied' && t.copied}
        {feedback === 'manual' && t.manual}
      </span>
    </div>
  );
}
