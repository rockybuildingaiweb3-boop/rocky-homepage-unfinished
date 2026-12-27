import type { KeyboardEvent } from 'react';
import { readingHref } from '../../data/site/reading';
import { chapters } from '../../data/site/chapters';
import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import './contents.css';

function navigateDirectory(event: KeyboardEvent<HTMLOListElement>) {
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const links = Array.from(event.currentTarget.querySelectorAll('a'));
  const current = links.indexOf(document.activeElement as HTMLAnchorElement);
  const step = { ArrowLeft: -1, ArrowUp: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
  if (step) {
    event.preventDefault();
    links[(current + step + links.length) % links.length].focus();
  } else if (/^[1-4]$/.test(event.key)) {
    event.preventDefault();
    links[Number(event.key) - 1].click();
  }
}

// A different hour over each arch. These are also the phases on the passage to Skills.
function Phase({ index }: { index: number }) {
  return (
    <svg aria-hidden="true" viewBox="-23 -16 46 32" className="folio-phase" stroke="currentColor" fill="none">
      <circle r="10" strokeWidth=".8" />
      {index === 0 && <circle r="13" strokeWidth="4" pathLength="16" strokeDasharray=".15 .85" />}
      <path fill="currentColor" stroke="none" d={[
        'M-8 0A8 8 0 1 1 8 0A8 8 0 1 1-8 0',
        'M0-10A10 10 0 1 1 0 10Q-11 0 0-10',
        'M0-10A10 10 0 1 1 0 10Z',
        'M0-10A10 10 0 1 1 0 10Q11 0 0-10',
      ][index]} />
    </svg>
  );
}

// A morning sun above the same lake where the last window ends at dusk.
function Morning() {
  return (
    <svg className="folio-dawn" viewBox="0 0 160 160" fill="none" stroke="#926632" strokeWidth=".8">
      <circle cx="94" cy="58" r="23" strokeDasharray="1 3" />
      <circle cx="94" cy="58" r="19" opacity=".7" />
      <circle cx="94" cy="58" r="16" fill="#ffda88" stroke="#dea053" />
      <path d="M63 58H71M117 58H125M94 28V35M94 81V88" />
      <path d="M58 96q5-3 10 2q1-6 7-8M79 105q3-3 7 0q0-4 5-6M103 91q4-2 8 1q2-5 7-5" stroke="#633a1f" />
    </svg>
  );
}

export function Contents({ current, navigate }: { current: string; navigate: (id: string) => void }) {
  const [language] = useReadingLanguage();
  return (
    <div className="folio-directory">
      <h2 lang={language} id="directory-heading">
        <i aria-hidden="true" />
        {language === 'en' ? <>Table of <em>Contents</em></> : <>展览<em>目录</em></>}
        <i aria-hidden="true" />
      </h2>
      <ol onKeyDown={navigateDirectory}>
        {chapters.map(({ id, label, cn, art, en, zh }, index) => (
          <li key={id} style={{ animationDelay: `${55 + index * 62}ms` }}>
            <a className="folio-door" href={readingHref(language, id)} aria-keyshortcuts={String(index + 1)}
              aria-current={current === id ? 'location' : undefined}
              onClick={event => {
                if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                navigate(id);
              }}>
              <span className="folio-arch" aria-hidden="true">
                <span className="folio-view">
                  <img src={'/assets/imgs/' + art + '.webp'} alt="" draggable="false"
                    onError={event => { event.currentTarget.hidden = true; }} />
                  {id === 'home' && <Morning />}
                </span>
                <Phase index={index} />
                <span className="folio-numeral">0{index + 1}</span>
              </span>
              <span className="folio-title">{language === 'en' ? label : cn}</span>
              <span className="folio-caption" lang={language}>{language === 'en' ? en : zh}</span>
              <svg className="folio-pointer" aria-hidden="true" width="40" height="18" viewBox="0 0 40 18" fill="none" stroke="currentColor">
                <path d="M0 9H38 M30 2Q32 7 38 9Q32 11 30 16" />
              </svg>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
