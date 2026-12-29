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

function WaxSeal({ embossed = false }: { embossed?: boolean }) {
  return (
    <span className="letter-wax" aria-hidden="true">
      <span className="rb-monogram" />
      {embossed && <img src="/assets/imgs/editions/wax.webp" alt=""
        onLoad={event => { event.currentTarget.dataset.inked = 'true'; }} />}
    </span>
  );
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

// One plate, cropped to a strip on a narrow sheet. The tiny boat and the
// moon belong to the painting, so only the cloth bookmark moves on opening.
function Frontispiece() {
  return (
    <div className="letter-cover" aria-hidden="true">
      <svg className="letter-rose" viewBox="0 0 200 240" fill="none" stroke="currentColor" strokeLinejoin="round">
        <g opacity=".72" strokeWidth=".7">
          <circle cx="100" cy="114" r="87" />
          <circle cx="100" cy="114" r="91" strokeDasharray="1 4" />
          <path d="M100 4V37M100 191V232M5 114H30M170 114H195M25 155Q88 221 177 152" />
        </g>
        <path fill="currentColor" d="M100 11Q101 26 111 27Q101 28 100 43Q99 28 89 27Q99 26 100 11ZM100 198L103 209L100 220L97 209Z" />
        <g strokeWidth="1.4">
          <path d="M101 132C82 134 63 111 60 94L48 87Q48 82 65 78C63 69 74 67 80 70Q90 49 112 61Q137 56 136 77L151 82Q150 109 119 123Q114 130 101 132Z" />
          <path d="M48 87Q80 81 98 110M65 78Q81 74 91 88Q101 101 116 87C134 71 134 84 151 82M80 70Q111 57 124 81M112 61Q128 64 128 79" />
          <path d="M91 88C87 72 103 67 115 79Q120 91 102 91C91 88 98 77 107 79Q112 82 104 84M77 91Q80 108 106 128M136 81C109 85 111 106 95 113Q89 119 93 130M145 87Q137 92 133 105T113 126" />
          <path d="M75 117Q75 129 88 135L77 137Q98 143 103 132Q121 137 130 124L115 129M101 132C87 154 104 165 94 190M98 176Q108 157 122 154M113 159Q113 139 153 141Q131 170 113 159ZM97 165Q84 150 58 147M89 158Q90 143 51 143Q66 166 89 158Z" />
        </g>
        <path d="M76 97Q61 91 55 91M62 95Q69 96 77 102M67 100L81 108M121 154L143 145M128 151L134 145M124 153L134 153M115 115Q123 102 136 93M117 118L130 104M94 167L101 175M95 171L98 175" strokeWidth=".8" />
      </svg>
      <img className="letter-art" src="/assets/imgs/editions/frontispiece.webp" alt="" draggable={false}
        onLoad={event => { event.currentTarget.dataset.inked = 'true'; }} />
      <i className="letter-ribbon">
        <svg viewBox="0 0 20 46" fill="none" stroke="currentColor" strokeWidth=".75">
          <path d="M10 0V13m0 20v10M10 8C10 20 6 23 2 23c4 0 8 3 8 15 0-12 4-15 8-15-4 0-8-3-8-15Z" />
          <path d="m10 16 2.5 7-2.5 7-2.5-7Z" fill="currentColor" />
        </svg>
      </i>
    </div>
  );
}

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
    <dialog ref={dialog} className="garden-letter" lang={language} style={{ transformOrigin: origin }} aria-labelledby="letter-heading"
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
            <span className="letter-imprint">
              <svg width="38" height="18" viewBox="0 0 38 18" aria-hidden="true" fill="none" stroke="currentColor">
                <path d="M1 14h36M4 16h19m3 0h5M12 14a7 7 0 0 1 14 0M19 1v4m-5-3 1 3m8 0 1-3M8 5l4 3m14 0 4-3M5 10l5 1m18 0 5-1" strokeWidth=".9" />
              </svg>
              {language === 'en' ? 'From the garden' : '来自花园'}
            </span>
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
              <span className="letter-stamp" aria-hidden="true">
                <svg className="letter-cancel" viewBox="0 0 116 46" width="116" fill="none" stroke="currentColor">
                  {[4,12,20,28,36].map(y => <path key={y} d={`M0 ${y}q17 10 35 3t35 0t43 1`} />)}
                </svg>
                <WaxSeal embossed />
              </span>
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
