import { memo } from 'react';

// Two distances of starlight, batched by exposure rather than one node per star.
const pinpoints = [0, 1].map(layer => Array.from({ length: 122 }, (_, i) => {
  const n = i + layer * 122;
  return `M${(n * 577) % 1440} ${(n * 1237 + n * n * 7) % 900}h.1`;
}).join(''));

// Gold dust in a tapering band along the ecliptic. Deterministic on replay.
function dustBand() {
  let seed = 612;
  const sample = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 1250 }, () => {
    const t = sample() * Math.PI * 2;
    const r = 1 + (sample() - .5) * sample() ** 3 * .32;
    return `M${(Math.cos(t) * 375 * r).toFixed(1)} ${(Math.sin(t) * 137 * r).toFixed(1)}h.1`;
  }).join('');
}
const dust = dustBand();

export const PreludeSky = memo(function PreludeSky() {
  return (
    <div className="opening-space" aria-hidden="true">
      <div className="opening-nebula" />
      <svg className="opening-pinpoints" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice"
        stroke="currentColor" strokeLinecap="round">
        <path d={pinpoints[0]} opacity=".48" />
        <path d={pinpoints[1]} opacity=".68" strokeWidth="1.6" />
      </svg>
      <div className="opening-horizon" />
    </div>
  );
});

export const GildedOrbit = memo(function GildedOrbit() {
  return (
    <svg className="opening-orbits" viewBox="-490 -320 980 640" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="prelude-gold" x2="1" y2=".45">
          <stop stopColor="#6e4434" /><stop offset=".16" stopColor="#ffdfa0" />
          <stop offset=".27" stopColor="#cb895c" /><stop offset=".49" stopColor="#fff0be" />
          <stop offset=".64" stopColor="#8e5c49" /><stop offset=".88" stopColor="#fff1c9" />
          <stop offset="1" stopColor="#c38052" />
        </linearGradient>
        <path id="prelude-star" d="M0-19Q.7-1 13 0Q.7 1 0 19Q-.7 1-13 0Q-.7-1 0-19Z" />
      </defs>
      <g transform="rotate(-27)" stroke="url(#prelude-gold)">
        <path d={dust} strokeLinecap="round" strokeWidth=".9" opacity=".72"/>
        <ellipse rx="388" ry="144" strokeWidth=".7" />
        <ellipse className="orbit-trace" rx="388" ry="144" pathLength="1"
          stroke="#ffedbc" strokeDasharray=".067 .933" strokeWidth="1" strokeLinecap="round" />
        <ellipse rx="395" ry="148" strokeWidth=".32" opacity=".72" />
        <g stroke="#f0ce95" strokeWidth=".6">
          <circle cx="-388" r="6" />
          <circle cx="-388" r="2.3" fill="#f7d9ab" />
          <circle cx="-274" cy="102" r="2" fill="#fdf0c9" />
          <circle cx="339" cy="-70" r="13" strokeDasharray="1 2" />
          <circle cx="339" cy="-70" r="9" fill="#100f21" />
          <path d="M339-79a9 9 0 1 0 9 10a8 8 0 0 1-9-10Z" fill="#ffedc7" />
        </g>
      </g>
      <g fill="#ffe3ab">
        <use href="#prelude-star" x="244" y="-213" className="opening-spark" />
        <use href="#prelude-star" transform="translate(-298 198) scale(.32)" />
        <use href="#prelude-star" transform="translate(-202 181) scale(.67)" />
      </g>
    </svg>
  );
});
