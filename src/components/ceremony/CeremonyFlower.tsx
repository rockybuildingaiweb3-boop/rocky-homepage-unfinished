import { memo, useState } from 'react';

// The cloche, light and horizon all use the dial's 444-unit engraving grid.
const glass = 'M-106 78V-22a106 106 0 0 1 212 0V78';
const etching = Array.from({ length: 17 }, (_, i) => {
  const x = 128 - i * 4.4;
  const y = 83 + i * 2.05;
  return `M${-x} ${y} Q0 ${y - 37 + i * .8} ${x} ${y}`;
}).join('');

export const CeremonyFlower = memo(function CeremonyFlower() {
  const [fallback, setFallback] = useState(false);
  return (
    <div className="opening-rose" aria-hidden="true">
      <svg viewBox="-222 -222 444 444" fill="none">
        <defs>
          <linearGradient id="cloche-rim" x1="0" y1="0" x2="1" y2=".65">
            <stop stopColor="#fff7da" />
            <stop offset=".3" stopColor="#fedcad" stopOpacity=".34" />
            <stop offset=".56" stopColor="#ffc682" stopOpacity=".08" />
            <stop offset=".85" stopColor="#ffd7a4" stopOpacity=".6" />
            <stop offset="1" stopColor="#fff8de" />
          </linearGradient>
          <linearGradient id="cloche-glass">
            <stop stopColor="#ccdfff" stopOpacity=".15" />
            <stop offset=".06" stopColor="#ffe6ce" stopOpacity=".03" />
            <stop offset=".32" stopColor="#ffd3ac" stopOpacity="0" />
            <stop offset=".86" stopColor="#eec9ff" stopOpacity="0" />
            <stop offset="1" stopColor="#d3dbff" stopOpacity=".12" />
          </linearGradient>
          <linearGradient id="cloche-shadow" x2="0" y2="1">
            <stop stopColor="#ffd89c" stopOpacity=".64" />
            <stop offset="1" stopColor="#ffab7a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={glass} fill="url(#cloche-glass)" />
        <path className="cloche-outline" d={glass} pathLength="1" stroke="url(#cloche-rim)" strokeWidth="1.3" />
        <path d="M-99 18V-26A100 100 0 0 1-42-113Q-96-79-96-25Z M100 65L97-17Q97-51 83-74Q102-51 100 1Z"
          fill="#fff5ee" opacity=".38" />
        <path d="M-92-40Q-88-70-60-93Q-84-67-92-40Z" fill="#ffefd4"/>
        <g stroke="#f3c984">
          <path d="M-9-128L0-145L9-128M-13-128H13" />
          <circle cy="-139" r="4" fill="#ffecc0" />
        </g>
        <path d={etching} stroke="url(#cloche-shadow)" strokeWidth=".6" />
        <path d="M-137 83Q0 44 137 83" stroke="url(#cloche-rim)" strokeWidth="1.6"/>
        <g fill="#ffddaa">
          <circle cx="-118" cy="78" r="2"/><circle cx="118" cy="78" r="2"/>
          <text x="2" y="133" fontFamily="Georgia, serif" fontSize="13" textAnchor="middle" letterSpacing="3">B 612</text>
        </g>
      </svg>
      <img className={fallback ? 'rose-fallback' : 'rose-bloom'}
        src={fallback ? '/assets/imgs/loader-flower.png' : '/assets/imgs/prelude-rose.webp'}
        onError={fallback ? undefined : () => setFallback(true)}
        fetchPriority="high" draggable={false} alt="" />
    </div>
  );
});
