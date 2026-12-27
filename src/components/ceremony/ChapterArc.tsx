import { memo } from 'react';
import './chapter-arc.css';

interface ChapterArcProps {
  chapter: 'orbit' | 'contact';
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

// Keep the central engraving round while the fine threads stretch with the viewport.
export const ChapterArc = memo(function ChapterArc({ chapter }: ChapterArcProps) {
  const closing = chapter === 'contact';
  const thread = closing
    ? 'M0 49 C213 124 317-19 500 50 S787-24 1000 51'
    : 'M0 50 C200 112 284 4 500 50 S800-12 1000 50';
  return (
    <div className={`chapter-arc arc-${chapter}`} aria-hidden="true">
      <svg className="arc-threads" viewBox="0 0 1000 100" preserveAspectRatio="none" fill="none" stroke="currentColor">
        <path d={thread} opacity=".56" />
        <path d={thread} strokeDasharray="1 4" transform="translate(0 6)" opacity=".64" />
        <path d={thread} transform="translate(0 100) scale(1 -1)" opacity=".45" />
        <path d={thread} className="arc-glint" pathLength="1" strokeWidth="1.6" />
        <path d={thread} className="arc-glint" pathLength="1" strokeWidth="1.6" transform="translate(1000) scale(-1 1)" />
        <path d="M0 50H1000" opacity=".38" />
      </svg>
      <svg className="arc-moon" viewBox="-140 -48 280 96" fill="none" stroke="currentColor">
        {closing ? <WingedLetter /> : <LunarDial />}
      </svg>
    </div>
  );
});
