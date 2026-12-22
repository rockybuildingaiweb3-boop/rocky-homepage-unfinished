import { memo } from 'react';
import './garden-horizon.css';

// Keep the instrument round. Only the two engraved wings span the viewport.
export const GardenHorizon = memo(function GardenHorizon() {
  return (
    <>
      <svg className="horizon-wings" viewBox="-720 -110 1440 220" preserveAspectRatio="none" fill="none">
        <defs>
          <path id="horizon-thread" d="M-725-100C-518 87-340-142 0 0C340-142 518 87 725-100" />
        </defs>
        <g stroke="currentColor" strokeWidth=".8">
          {Array.from({ length: 7 }, (_, i) => (
            <use key={i} href="#horizon-thread" transform={`scale(1 ${1 - i * .105})`} opacity={i === 0 ? .72 : .25} />
          ))}
          <path d="M-720-64C-471-152-386 90 0 0C386 90 471-152 720-64" strokeDasharray="1 5" />
          <path d="M-720 0H720" />
          <path d="M-480 7H480" opacity=".38" />
        </g>
      </svg>
      <svg className="horizon-sun" viewBox="-160 -110 320 220" fill="none" stroke="currentColor">
        <defs>
          <clipPath id="garden-horizon-line"><rect x="-160" y="-110" width="320" height="110" /></clipPath>
          <linearGradient id="setting-light" x2="0" y2="1">
            <stop stopColor="#fffde1" />
            <stop offset="1" stopColor="var(--rim)" />
          </linearGradient>
        </defs>
        <g clipPath="url(#garden-horizon-line)">
          <g className="horizon-scale">
            <circle r="95" opacity=".56" />
            <circle r="90" pathLength="180" strokeWidth="5" strokeDasharray=".22 .78" />
            <circle r="87" pathLength="36" strokeWidth="13" strokeDasharray=".06 .94" />
            <circle r="78" opacity=".6" strokeDasharray="1 4" />
          </g>
          <g className="horizon-disc">
            <circle r="33" strokeWidth=".7" />
            <circle r="38" strokeDasharray="1 5" />
            <circle r="29" fill="url(#setting-light)" stroke="#fff7d5" />
          </g>
        </g>
        <path d="M0-108Q1-96 8-95Q1-94 0-82Q-1-94-8-95Q-1-96 0-108Z" fill="currentColor" />
        <path d="M-52 6H52M-29 12H29M-15 18H15M-6 24H6" opacity=".74" />
        {[-124,-96,96,124].map(x => <circle key={x} cx={x} r="2.1" fill="currentColor" />)}
      </svg>
    </>
  );
});
