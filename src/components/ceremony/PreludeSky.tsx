import { memo } from 'react';
import { MoonlitSky } from './MoonlitSky';

// The near stars move independently of the painted Milky Way.
const lights = [
  [8, 37, 7], [14, 67, 13], [21, 22, 9], [28, 79, 6], [32, 14, 4], [39, 88, 6],
  [63, 10, 10], [67, 74, 5], [76, 58, 14], [84, 80, 8], [92, 31, 7], [95, 62, 5],
];

// Batch the distant pinpoints into two paths without a per-frame particle loop.
const pinpoints = [0, 1].map(layer => Array.from({ length: 85 }, (_, i) => {
  const n = i + layer * 85;
  return `M${(n * 577) % 1440} ${(n * 1237 + n * n * 7) % 900}h.1`;
}).join(''));

export const PreludeSky = memo(function PreludeSky() {
  return (
    <div className="opening-space" aria-hidden="true">
      <MoonlitSky light="night" />
      <svg className="opening-pinpoints" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice"
        stroke="currentColor" strokeLinecap="round">
        <path d={pinpoints[0]} opacity=".4" />
        <path d={pinpoints[1]} opacity=".72" strokeWidth="1.5" />
      </svg>
      <div className="opening-lights">
        {lights.map(([x, y, size], i) => (
          <i key={x} style={{ left: x + '%', top: y + '%', width: size, animationDelay: `${i * -.41}s` }} />
        ))}
      </div>
      <svg className="opening-orbits" viewBox="-470 -222 940 444" fill="none">
        <defs>
          <linearGradient id="prelude-gold">
            <stop stopColor="#a0673e" /><stop offset=".14" stopColor="#ffebc4" />
            <stop offset=".35" stopColor="#cd8d56" /><stop offset=".62" stopColor="#ffe5a8" />
            <stop offset=".78" stopColor="#aa633b" /><stop offset=".91" stopColor="#fff4c9" />
            <stop offset="1" stopColor="#d1925b" />
          </linearGradient>
        </defs>
        <g transform="rotate(-13)" stroke="url(#prelude-gold)">
          <ellipse rx="427" ry="105" strokeWidth=".7" opacity=".48" />
          <ellipse rx="449" ry="108" strokeDasharray=".8 5" opacity=".76" />
          <g fill="#121021" stroke="#f2cb93">
            <circle cx="-427" r="5"/><circle cx="-427" r="10" fill="none" opacity=".45"/>
            <circle cx="427" r="3" fill="#ffedc7" />
            <circle cx="371" cy="-52" r="5" />
            <circle cx="-253" cy="85" r="2" fill="#ffe3a9" />
          </g>
        </g>
        <circle r="214" stroke="url(#prelude-gold)" strokeDasharray="1 5" opacity=".62" />
      </svg>
      <div className="opening-horizon" />
    </div>
  );
});
