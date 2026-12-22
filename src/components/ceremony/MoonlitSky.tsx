import { memo } from 'react';
import './moonlit-sky.css';

export function Crescent() {
  return (
    <g>
      <path className="sky-crescent" d="M0-40A40 40 0 1 0 40 0A33 33 0 1 1 0-40Z" />
      <path d="M24-40Q25-20 40-19Q25-18 24 2Q23-18 8-19Q23-20 24-40Z" fill="currentColor" />
    </g>
  );
}

// The engraving scales independently from the pigment so the moon stays round
// when a portrait viewport crops the Milky Way.
export const MoonlitSky = memo(function MoonlitSky({ light }: { light: 'night' | 'dawn' | 'dusk' }) {
  return (
    <div className={`moonlit-sky sky-${light}`} aria-hidden="true">
      <div className="sky-pigment" />
      <svg className="sky-asterism" viewBox="0 0 280 132" fill="none">
        <path d="M9 100L70 68L131 82L164 32L201 72L269 20M70 68L99 21L164 32" stroke="currentColor" strokeWidth=".8" opacity=".65" />
        {[[9,100],[70,68],[131,82],[164,32],[201,72],[269,20],[99,21]].map(([x,y], i) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            {i % 2 === 0 ? <circle r="2.1" fill="currentColor" /> : (
              <>
                <circle r="7" stroke="currentColor" strokeWidth=".6" />
                <path d="M0-14Q1-1 10 0Q1 1 0 14Q-1 1-10 0Q-1-1 0-14Z" fill="currentColor" />
              </>
            )}
          </g>
        ))}
      </svg>
      {light === 'night' && (
        <svg className="sky-moon" viewBox="-90 -90 180 180" fill="none">
          <circle r="50" stroke="currentColor" strokeWidth=".8" />
          <circle r="56" stroke="currentColor" strokeDasharray="1 5" />
          <ellipse rx="96" ry="28" transform="rotate(-27)" stroke="currentColor" strokeWidth=".8" />
          <circle cx="84" cy="-47" r="2.8" fill="currentColor" />
          <Crescent />
        </svg>
      )}
    </div>
  );
});
