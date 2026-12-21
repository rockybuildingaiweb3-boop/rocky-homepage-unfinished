import { memo } from 'react';

// The same engraved scale surrounds the opening rose and the garden's signature.
const scale = Array.from({ length: 120 }, (_, i) => {
  const a = (i * Math.PI) / 60;
  const inner = i % 10 === 0 ? 176 : i % 5 === 0 ? 182 : 187;
  const xy = (r: number) => `${(Math.sin(a) * r).toFixed(2)} ${(Math.cos(a) * r).toFixed(2)}`;
  return `M${xy(inner)}L${xy(191)}`;
}).join('');

export const CelestialDial = memo(function CelestialDial({ crest = false }: { crest?: boolean }) {
  return (
    <svg viewBox="-222 -222 444 444" className="celestial-dial" aria-hidden="true" fill="none">
      <g className="dial-engraving" stroke="currentColor" strokeWidth=".85">
        <circle r="196" opacity=".55" />
        <circle r="166" strokeDasharray="1 7" opacity=".8" />
        {crest ? (
          <g className="dial-scale">
            <circle r="204" opacity=".55" />
            <circle r="187" pathLength="360" strokeDasharray=".4 .6" strokeWidth="7" />
            <circle r="183" pathLength="72" strokeDasharray=".12 .88" strokeWidth="15" />
            <circle r="179" pathLength="12" strokeDasharray=".03 .97" strokeWidth="24" />
            <circle r="155" strokeDasharray="8 6 1 6" opacity=".75" />
          </g>
        ) : <path d={scale} className="dial-scale" />}
        <ellipse rx="219" ry="135" transform="rotate(-32)" opacity=".65" />
        <ellipse rx="219" ry="135" transform="rotate(32)" opacity=".65" />
      </g>
      {[0, 90, 180, 270].map((angle) => (
        <g key={angle} transform={`rotate(${angle}) translate(0 -196)`}>
          <path fill="currentColor" d="M0-19Q1-1 11 0Q1 1 0 19Q-1 1-11 0Q-1-1 0-19Z" />
          <circle r="5" fill="none" stroke="currentColor" strokeWidth=".8" />
        </g>
      ))}
      <g className="dial-orbit" fill="currentColor">
        {crest ? (
          <g transform="translate(196 0)" fill="#c58d35">
            <circle r="11" fill="#fff5d8" stroke="currentColor" strokeWidth="2" />
            <path d="M0-17Q1-1 13 0Q1 1 0 17Q-1 1-13 0Q-1-1 0-17Z" />
          </g>
        ) : <circle cx="196" r="3.5" />}
        <circle cx="-196" r="2" />
        <circle cy="-166" r="3" />
      </g>
    </svg>
  );
});
