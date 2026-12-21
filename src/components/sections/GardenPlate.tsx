import { memo } from 'react';
import { MoonlitSky } from '../ceremony/MoonlitSky';

// The hairlines are drawn at the size of the sheet. Only the graduated ring rotates.
export const GardenPlate = memo(function GardenPlate() {
  return (
    <div className="garden-plate" aria-hidden="true">
      <MoonlitSky light="dawn" />
      <div className="garden-sky">
        <svg viewBox="-510 -510 1020 1020" fill="none" stroke="currentColor">
          <circle r="494" />
          <circle r="477" />
          <circle r="458" strokeDasharray="1 5" />
          <g className="garden-graduations">
            <circle r="490" pathLength="720" strokeWidth="6" strokeDasharray=".16 .84" />
            <circle r="487" pathLength="144" strokeWidth="12" strokeDasharray=".05 .95" />
            <circle r="483" pathLength="24" strokeWidth="19" strokeDasharray=".01 .99" />
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} transform={`rotate(${i * 30})`} fill="currentColor"
                d="M0-507Q1-494 8-494Q1-493 0-481Q-1-493-8-494Q-1-494 0-507Z" />
            ))}
          </g>
          <ellipse rx="316" ry="562" transform="rotate(49)" />
          <ellipse rx="316" ry="562" transform="rotate(-49)" />
          <path d="M-510-100Q0-830 510-100M-510-84Q0-814 510-84" strokeWidth=".7" />
        </svg>
      </div>
      <div className="garden-frame">
        {['nw', 'ne', 'se', 'sw'].map((corner) => (
          <svg key={corner} className={`garden-corner ${corner}`} viewBox="0 0 64 64" fill="none">
            <path d="M1 63V23L23 1H63M7 50V27L27 7H50" stroke="currentColor" strokeWidth=".8" />
            <path d="M1 1H20Q1 1 1 20ZM11 3Q11 11 19 11Q11 11 11 19Q11 11 3 11Q11 11 11 3Z" fill="currentColor" />
            <circle cx="21" cy="21" r="1.5" fill="currentColor" />
          </svg>
        ))}
        <div className="garden-head-rule"><i /></div>
        <div className="garden-margin verso">Vol. I · Living Digital Museum</div>
        <div className="garden-margin recto">Botanica × Astrolabe</div>
      </div>
    </div>
  );
});

// Fine tulip engravings at the ends of the signature, mirrored from a single stem.
export function TulipEngraving() {
  return (
    <svg className="garden-tulip" viewBox="0 0 130 58" fill="none" stroke="currentColor"
      strokeWidth=".95" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M125 44C80 44 66 46 35 25M92 44C68 42 48 45 16 36C38 50 58 48 77 44" />
      <path d="M81 43Q64 41 56 18Q72 25 76 41M60 23Q67 31 70 39M27 40Q43 45 60 44" />
      <path d="M35 25C27 29 16 22 10 8Q17 12 22 11Q27 13 35 25ZM35 25Q36 9 18 4Q21 7 22 11M16 10L14 5L20 8" />
      <path d="M16 14Q25 24 35 25M23 15Q30 22 32 23M26 11Q32 17 33 22" strokeWidth=".6" />
      <path d="M93 27Q93 34 99 34Q93 34 93 41Q93 34 87 34Q93 34 93 27Z" fill="currentColor" stroke="none" />
      <circle cx="128" cy="44" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}
