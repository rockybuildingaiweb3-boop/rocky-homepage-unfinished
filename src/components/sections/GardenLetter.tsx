import { memo, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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

// A gilt frontispiece printed over the same night sky as the opening.
const Frontispiece = memo(function Frontispiece() {
  return (
    <div className="letter-cover" aria-hidden="true">
      <span>Vol. I</span>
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
          <textPath href="#letter-orbit" startOffset="50%">LIVING DIGITAL MUSEUM</textPath>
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

function Letter({ onDismiss, onReadJournal }: LetterProps & { onDismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [language, setLanguage] = useState<Locale>('en');
  const locales = ['en', 'zh-CN'] as const;

  useLayoutEffect(() => {
    const page = dialog.current!;
    page.showModal();
    return () => page.close();
  }, []);

  return (
    <dialog ref={dialog} className="garden-letter" aria-labelledby="letter-heading"
      onCancel={event => { event.preventDefault(); onDismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) onDismiss(); }}>
      <div className="letter-spread">
        <Frontispiece />
        <article className="letter-page" lang={language}>
          <header>
            <button type="button" aria-label="Close letter" className="letter-close" onClick={onDismiss}>
              <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M2 2l16 16M18 2 2 18" stroke="currentColor" />
              </svg>
            </button>
            <div role="group" aria-label="Letter language">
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
          <button type="button" className="letter-read" onClick={() => {
            // Release the native focus trap before Studio focuses the journal cover.
            dialog.current?.close();
            onDismiss();
            onReadJournal(language);
          }}>
            {gardenLetter[language].action}
            <svg width="36" height="14" viewBox="0 0 36 14" aria-hidden="true">
              <path d="M0 7h34m-6-6 6 6-6 6" fill="none" stroke="currentColor" />
            </svg>
          </button>
        </article>
      </div>
    </dialog>
  );
}

export const GardenLetter = memo(function GardenLetter({ onReadJournal }: LetterProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="garden-keepsake letter-trigger" aria-label="Open a letter from Rocky"
        aria-haspopup="dialog" onClick={event => {
          event.currentTarget.focus({ preventScroll: true });
          setOpen(true);
        }}>
        <span className="letter-envelope" aria-hidden="true">
          <span className="letter-flap" />
          <WaxSeal />
        </span>
        <span className="garden-caption">A letter</span>
      </button>
      {open && createPortal(
        <Letter onDismiss={() => setOpen(false)} onReadJournal={onReadJournal} />,
        document.body
      )}
    </>
  );
});
