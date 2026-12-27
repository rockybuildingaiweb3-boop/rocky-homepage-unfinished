import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import { memo, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BLOG_PAGES } from '../../data/site/blog';
import { gardenLetter } from '../../data/site/gardenLetter';
import { computeStrokeProgressWindows, SIGNATURE_STROKE_DEFS } from '../ceremony/signatureGeometry';
import './garden-letter.css';

type Locale = keyof typeof gardenLetter;
type LetterProps = { onReadJournal: (language: Locale) => void };

// Reuse the ceremony's stroke speeds and pen lifts without a playback loop.
const { windows, totalDuration } = computeStrokeProgressWindows(
  SIGNATURE_STROKE_DEFS.map(stroke => stroke.approxLength)
);

function WaxSeal() {
  return <span className="letter-wax" aria-hidden="true"><span className="rb-monogram" /></span>;
}

function Envelope() {
  return (
    <span className="letter-envelope" aria-hidden="true">
      <span className="letter-flap" />
      <span className="letter-insert">
        <svg viewBox="0 0 1150 360" fill="none" stroke="currentColor" strokeWidth="17" strokeLinecap="round">
          {SIGNATURE_STROKE_DEFS.map(({ id, pathD }) => <path key={id} d={pathD} />)}
        </svg>
      </span>
      <span className="letter-pocket" />
      <svg className="letter-tooling" viewBox="0 0 160 104" fill="none" stroke="currentColor">
        <path d="M5 9V99H155V9M2 6L80 65L158 6M3 101L80 43L157 101" strokeWidth=".86" />
        {[1, -1].map(direction => (
          <g key={direction} transform={direction === 1 ? undefined : 'translate(160 0) scale(-1 1)'}>
            <path d="M13 93Q31 90 51 70M26 88Q28 78 38 74Q36 82 26 88ZM32 85Q44 86 49 79Q38 79 32 85Z" />
            <path d="M11 85Q11 92 17 93Q11 93 11 100Q10 93 5 93Q11 92 11 85Z" fill="currentColor" />
          </g>
        ))}
      </svg>
      <WaxSeal />
    </span>
  );
}

// A gilt frontispiece printed over the same night sky as the opening.
const Frontispiece = memo(function Frontispiece() {
  const [language] = useReadingLanguage();
  return (
    <div className="letter-cover" aria-hidden="true">
      <span>{language === 'en' ? 'Vol. I' : '卷一'}</span>
      <svg viewBox="-170 -190 340 380" fill="none" stroke="currentColor" strokeWidth=".8">
        <defs>
          <path id="letter-orbit" d="M-122 0A122 122 0 0 1 122 0" />
          <path id="letter-star" fill="currentColor" d="M0-15Q1-1 9 0Q1 1 0 15Q-1 1-9 0Q-1-1 0-15Z" />
        </defs>
        <circle r="149" opacity=".56" />
        <circle r="142" strokeDasharray=".9 2.2" />
        <circle r="112" />
        <circle r="108" opacity=".5" />
        <g opacity=".55">
          {Array.from({ length: 18 }, (_, i) => (
            <ellipse key={i} rx="105" ry="77" transform={`rotate(${i * 10})`} />
          ))}
        </g>
        <text fill="currentColor" textAnchor="middle" stroke="none">
          <textPath href="#letter-orbit" startOffset="50%">{language === 'en' ? 'LIVING DIGITAL MUSEUM' : '数字艺术馆'}</textPath>
        </text>
        <path d="M0-181V-158M0 158V181M-116 80A141 141 0 0 0 116 80M-121 42A128 128 0 0 0 121 42" />
        <ellipse rx="178" ry="52" transform="rotate(-32)" opacity=".68" />
        <circle cx="151" cy="-96" r="4" fill="currentColor" />
        {[0,90,180,270].map(angle => (
          <use key={angle} href="#letter-star" transform={`rotate(${angle}) translate(0 -149)`} />
        ))}
        <path fill="currentColor" d="M-8 118a12 12 0 1 0 19 9a11 11 0 0 1-19-9Z" />
      </svg>
      <span className="rb-monogram" />
      <span>Rocky Babcock</span>
    </div>
  );
});

function Letter({ origin, onDismiss, onReadJournal }: LetterProps & { origin: string; onDismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [language, setLanguage] = useReadingLanguage();
  const locales = ['en', 'zh-CN'] as const;

  useLayoutEffect(() => {
    const page = dialog.current!;
    page.showModal();
    return () => page.close();
  }, []);

  return (
    <dialog ref={dialog} className="garden-letter" style={{ transformOrigin: origin }} aria-labelledby="letter-heading"
      onCancel={event => { event.preventDefault(); onDismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) onDismiss(); }}>
      <div className="letter-spread">
        <Frontispiece />
        <article className="letter-page" lang={language}>
          <header>
            <button type="button" aria-label={language === 'en' ? 'Close letter' : '收起信件'} className="letter-close" onClick={onDismiss}>
              <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M2 2l16 16M18 2 2 18" stroke="currentColor" />
              </svg>
            </button>
            <div role="group" aria-label={language === 'en' ? 'Letter language' : '信件语言'}>
              {locales.map(locale => (
                <button type="button" key={locale} lang={locale} aria-pressed={language === locale}
                  onClick={() => setLanguage(locale)}>{locale === 'en' ? 'EN' : '中文'}</button>
              ))}
            </div>
          </header>
          <div className="letter-body">
            {/* Both translations size the same grid cell to keep the binding still. */}
            <div className="letter-translations">
              {locales.map(locale => (
                <div key={locale} lang={locale} aria-hidden={language !== locale}>
                  <h2 id={language === locale ? 'letter-heading' : undefined}>{gardenLetter[locale].heading}</h2>
                  <p>{gardenLetter[locale].greeting}</p>
                  <p>{gardenLetter[locale].invitation}</p>
                  <p>{gardenLetter[locale].signoff}</p>
                </div>
              ))}
            </div>
            <div className="letter-autograph">
              <svg viewBox="0 0 1150 360" stroke="currentColor" fill="none" strokeWidth="6"
                strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Rocky Babcock">
                {windows.map(({ id, pathD, startTime, strokeDuration }) => (
                  <path key={id} d={pathD} pathLength="1" style={{
                    animationDelay: `${350 + 1050 * startTime / totalDuration}ms`,
                    animationDuration: `${1050 * strokeDuration / totalDuration}ms`,
                  }} />
                ))}
              </svg>
              <WaxSeal />
            </div>
          </div>
          <div className="letter-links">
            <a href={BLOG_PAGES[language]} target="_blank" rel="noopener noreferrer">
              {gardenLetter[language].action}
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M2 14L14 2M3 2H14V13" />
              </svg>
            </a>
            <button type="button" className="letter-read" onClick={() => {
              // Release the native focus trap before Studio focuses the journal cover.
              dialog.current?.close();
              onDismiss();
              onReadJournal(language);
            }}>
              {gardenLetter[language].selection}
              <svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true">
                <path d="M0 7h24m-6-6 6 6-6 6" fill="none" stroke="currentColor" />
              </svg>
            </button>
          </div>
        </article>
      </div>
    </dialog>
  );
}

export const GardenLetter = memo(function GardenLetter({ onReadJournal }: LetterProps) {
  const [language] = useReadingLanguage();
  const [origin, setOrigin] = useState<string | null>(null);
  return (
    <>
      <button type="button" className="garden-keepsake letter-trigger" aria-label={language === 'en' ? 'Open a letter from Rocky' : '打开 Rocky 的来信'}
        aria-haspopup="dialog" aria-expanded={!!origin} onClick={event => {
          event.currentTarget.focus({ preventScroll: true });
          const { x, y, width, height } = event.currentTarget.getBoundingClientRect();
          // The dialog is centred, even when the flower garden is partly scrolled.
          setOrigin(`calc(50% + ${x + width / 2 - innerWidth / 2}px) calc(50% + ${y + height / 2 - innerHeight / 2}px)`);
        }}>
        <Envelope />
        <span className="garden-caption">{language === 'en' ? 'A letter' : '一封信'}</span>
      </button>
      {origin && createPortal(
        <Letter origin={origin} onDismiss={() => setOrigin(null)} onReadJournal={onReadJournal} />,
        document.body
      )}
    </>
  );
});
