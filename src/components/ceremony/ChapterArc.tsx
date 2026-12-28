import { memo } from 'react';
import { chapters } from '../../data/site/chapters';
import { readingHref } from '../../data/site/reading';
import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import './chapter-arc.css';

interface ChapterArcProps {
  chapter: 'studio' | 'skills' | 'contact';
  navigate: (id: string) => void;
}

function LunarDial() {
  return (
    <>
      <defs>
        <clipPath id="passage-moon"><circle r="20" /></clipPath>
      </defs>
      <g className="arc-scale">
        <circle r="38" strokeDasharray=".22 .78" pathLength="72" strokeWidth="5" />
        <circle r="37" strokeDasharray=".05 .95" pathLength="12" strokeWidth="10" />
      </g>
      <circle r="31" fill="#09061a" strokeWidth=".8" />
      <circle r="27" strokeWidth=".6" opacity=".6" />
      <g className="arc-disc">
        <circle r="20" fill="#fff4ce" />
        <g clipPath="url(#passage-moon)" fill="#09061a" stroke="none">
          <image href="/assets/imgs/garden-luna.webp" x="-21" y="-21" width="42" height="42" opacity=".27" />
          <circle className="arc-shadow" r="20" />
          <g transform="scale(-1 1)"><circle className="arc-shadow waning" r="20" /></g>
        </g>
      </g>
      <g className="arc-satellite">
        <ellipse rx="62" ry="18" strokeWidth=".7" strokeDasharray="1 3" />
        <circle cx="-54" cy="9" r="2.5" fill="currentColor" />
        <circle cx="54" cy="-9" r="2.5" fill="currentColor" />
      </g>
      {[-1, 1].map(side => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d="M65 0H139" strokeWidth=".6" opacity=".6" />
          <circle cx="75" r="9" fill="#09061a" />
          <path d="M75-9A9 9 0 0 0 75 9Z" fill="currentColor" />
          <circle cx="105" r="7" fill="#09061a" />
          <path d="M105-7A7 7 0 0 0 105 7Q97 0 105-7" fill="currentColor" />
          <path d="M134-7Q135 0 140 0Q135 0 134 7Q133 0 128 0Q133 0 134-7" fill="currentColor" />
        </g>
      ))}
    </>
  );
}

function WingedLetter() {
  return (
    <>
      <defs>
        <linearGradient id="folded-vellum" x2="1" y2="1">
          <stop stopColor="#e4bb81" /><stop offset=".49" stopColor="#fff1cf" /><stop offset="1" stopColor="#b28550" />
        </linearGradient>
        <radialGradient id="letter-garnet" cx=".35" cy=".26" r=".85">
          <stop stopColor="#ca6265" /><stop offset=".56" stopColor="#8f2742" /><stop offset="1" stopColor="#430e24" />
        </radialGradient>
      </defs>
      <circle r="40" opacity=".6" strokeWidth=".6" />
      <circle r="35" strokeDasharray="1 3" opacity=".7" />
      {[-1, 1].map(side => (
        <g key={side} transform={`scale(${side} 1)`} strokeWidth=".8">
          <g className="arc-wing">
            <path d="M30 0C54-29 78-3 130-22C112 2 62-10 34 6M108-8C93 9 62 1 36 10M88 2C79 15 57 9 39 14M69 11Q59 18 42 17" />
            <path d="M39 1C71-16 91 0 129-21M48 4Q92-2 108-8M44 11L81 6" opacity=".6" />
          </g>
          <path d="M111 6Q112 15 119 15Q112 15 111 24Q110 15 103 15Q110 15 111 6Z" fill="currentColor" />
          <circle cx="130" cy="7" r="1.5" fill="currentColor" />
        </g>
      ))}
      <g stroke="#96603b" fill="url(#folded-vellum)" strokeWidth=".85" transform="translate(0 3)">
        <rect x="-27" y="-17" width="54" height="34" stroke="#f7d69e" />
        <path d="M-27 17L0-4L27 17Z" />
        <path className="arc-flap" d="M-27-17H27L0 4Z" fill="#fff0c9" />
        <g className="arc-jewel">
          <circle r="7.9" fill="url(#letter-garnet)" stroke="#4f1621" />
          <circle r="6.2" fill="none" stroke="#db9c81" />
          <path d="M0-5Q1-1 4 0Q1 1 0 5Q-1 1-4 0Q-1-1 0-5" fill="#ffe6b5" stroke="none" />
        </g>
      </g>
    </>
  );
}

function PaperBoat() {
  return (
    <g strokeWidth=".7" stroke="#fff0ce" strokeLinejoin="round">
      <defs>
        <linearGradient id="hull" x2=".8" y2="1">
          <stop stopColor="#aa6638" /><stop offset=".6" stopColor="#ffe9b8" /><stop offset="1" stopColor="#c89466"/>
        </linearGradient>
        <linearGradient id="keel" x2="0" y2="1">
          <stop stopColor="#fff6d4"/><stop offset="1" stopColor="#b66a39"/>
        </linearGradient>
        <g id="paper-ship">
          <path d="M-42-9L0-2 42-9 28 12H-28Z" fill="#864229" />
          <path d="M-25 5L2-23 24 6Z" fill="url(#hull)" />
          <path d="M2-23L3 6 24 6Z" fill="#ffedc0" />
          <path d="M-42-9L-28 12H8Z" fill="url(#keel)" />
          <path d="M42-9L28 12H-28Z" fill="url(#hull)" />
        </g>
      </defs>
      <g className="arc-sail">
        <use href="#paper-ship" />
        <use href="#paper-ship" opacity=".34" transform="translate(0 24) scale(1 -.62)"/>
        <path d="M-65 14H62M-40 18H52M-30 23H41M-27 28H29M-34 33H19M-21 40H18" strokeDasharray="12 2 7 9 17 4" className="arc-wake" />
      </g>
    </g>
  );
}

// All three passages run on the browser's scroll timeline. The chapter links
// remain stationary so they can be used during a transition or with a keyboard.
export const ChapterArc = memo(function ChapterArc({ chapter, navigate }: ChapterArcProps) {
  const [language] = useReadingLanguage();
  const zh = language === 'zh-CN';
  const index = chapters.findIndex(item => item.id === chapter);
  const shore = chapter === 'studio';
  const closing = chapter === 'contact';
  const thread = closing
    ? 'M0 61 C215 8 344 88 500 50 S779 88 1000 36'
    : 'M0 88 Q500 -2 1000 88';

  const scenes = zh
    ? ['水彩花园', '夜间画廊', '技能星图', '湖畔天文台']
    : ['The garden', 'The gallery', 'The atlas', 'The observatory'];

  function link(i: number) {
    const target = chapters[i];
    const next = i === index;
    return (
      <a href={readingHref(language, target.id)} aria-label={scenes[i] + ' · ' + (zh ? target.cn : target.label)} className={next ? 'passage-next' : 'passage-back'}
        onClick={e => {
          if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          navigate(target.id);
          document.querySelector<HTMLElement>(target.id === 'studio' ? '.studio-window' : '#' + target.id)
            ?.focus({preventScroll: true});
        }}>
        <span className="passage-caption">
          <span className="passage-plate">0{i + 1}<i />{zh ? target.cn : target.label}</span>
          <span>{scenes[i]}</span>
        </span>
        <svg className="passage-needle" width="46" height="22" viewBox="0 0 46 22" fill="none" aria-hidden="true">
          <path d="M0 11H43M35 4L43 11L35 18" stroke="currentColor" />
          <path d="M13 5Q13 11 19 11Q13 11 13 17Q13 11 7 11Q13 11 13 5" fill="currentColor" />

        </svg>
      </a>
    );
  }

  return (
    <div className={'passage passage-' + chapter}>
      <div className="passage-land" aria-hidden="true"><div /></div>
      <div className={'chapter-arc arc-' + chapter} aria-hidden="true">
        {!shore && (
          <svg className="arc-threads" viewBox="0 0 1000 100" preserveAspectRatio="none" fill="none" stroke="currentColor">
            <path d={thread} opacity=".52" />
            <path d={thread} strokeDasharray="1 5" transform="translate(0 6)" opacity=".7" />
            {closing && <path d={thread} transform="translate(0 100) scale(1 -1)" opacity=".4" />}
            <path d={thread} className="arc-glint" pathLength="1" strokeWidth="1.6" />
          </svg>
        )}
        <svg className="arc-moon" viewBox="-140 -48 280 96" fill="none" stroke="currentColor">
          {shore ? <PaperBoat /> : closing ? <WingedLetter /> : <LunarDial />}
        </svg>
      </div>
      <div className="passage-ends">
        {link(index - 1)}
        <svg className="passage-route" viewBox="0 0 800 48" preserveAspectRatio="none" aria-hidden="true" fill="none">
          {[-1, 1].map(side => (
            <g key={side} transform={side < 0 ? 'translate(800 0) scale(-1 1)' : undefined}>
              <path d="M0 12 Q122 2 235 26 T394 19" stroke="currentColor" strokeDasharray="1 6" opacity=".52" />
              <path className="passage-beam" d="M0 12 Q122 2 235 26 T394 19" stroke="currentColor" pathLength="1" />
            </g>
          ))}
        </svg>
        {link(index)}
      </div>
    </div>
  );
});
