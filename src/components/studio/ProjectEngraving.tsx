import type { ReactNode } from 'react';

// Each cover carries a small drawing of the subject of the work. Keep the
// original photograph and its WebGL texture separate from the ink layer.
const prints: Record<string, ReactNode> = {
  'rocky-blog': (
    <>
      <path d="M0 27C-14 13-31 14-46 16V-21Q-17-26 0-11Q17-26 46-21V16C31 14 14 13 0 27ZM0-11V27" />
      <path d="M-46-15L-53-14V22Q-22 18 0 32Q22 18 53 22V-14L46-15" />
      <g className="print-pages">
        {[-13,-7,-1,5].map(y => (
          <path key={y} pathLength="1" d={`M-38 ${y}q18 -1 30 7M38 ${y}q-18 -1 -30 7`} strokeWidth="1" />
        ))}
      </g>
      <path d="M-27-30L-36-42M-15-35L-19-51M15-35L19-51M27-30L36-42" />
      <path d="M0-62Q2-36 13-35Q2-34 0-15Q-2-34-13-35Q-2-36 0-62Z" fill="currentColor" />
    </>
  ),
  'aether-protocol': (
    <>
      <g className="print-orbit">
        {[0,60,120].map(angle => (
          <g transform={`rotate(${angle})`} key={angle}>
            <ellipse rx="53" ry="19" />
            <ellipse rx="48" ry="15" strokeWidth=".8" />
            <circle cx="53" r="3" fill="currentColor" />
            <circle cx="-53" r="3" fill="currentColor" />
          </g>
        ))}
      </g>
      <path d="M0-11L7 0L0 11L-7 0Z" fill="currentColor" />
    </>
  ),
  'neural-canvas': (
    <>
      <g className="print-wave">
        {Array.from({ length: 13 }, (_, i) => {
          const y = (i - 6) * 16;
          return <path key={i} d={`M-60 0C-33 ${y} 33 ${-y} 60 0`} strokeWidth={i % 3 ? 1 : 1.6} />;
        })}
      </g>
      <circle r="42" strokeDasharray="1 5" />
      <path d="M0-53V53M-4-42L0-52L4-42M-4 42L0 52L4 42" />
    </>
  ),
  'quantum-vault': (
    <>
      <g className="print-vault">
        {[0,72,144,216,288].map(angle => (
          <g transform={`rotate(${angle})`} key={angle}>
            <path d="M0-52L49.46-16.07L0 0ZM0-52L30.57 42.07" />
            <circle cy="-52" r="6" fill="#261c34" />
            <circle cy="-52" r="1.5" fill="currentColor" />
          </g>
        ))}
      </g>
      <circle r="11" fill="#261c34" /><circle r="4" fill="currentColor" />
    </>
  ),
  'veritas-identity': (
    <>
      <path d="M0-54L41-36V-8Q41 26 0 55Q-41 26-41-8V-36Z" />
      <path d="M0-47L35-32V-8Q35 21 0 47Q-35 21-35-8V-32Z" strokeWidth="1" />
      <g className="print-identity">
        {[0,45,90,135].map(angle => (
          <ellipse key={angle} rx="9" ry="27" transform={`rotate(${angle})`} />
        ))}
      </g>
      <circle r="9" fill="#261c34" /><path d="M0-6L4 0L0 6L-4 0Z" fill="currentColor" />
    </>
  ),
};

// The first impression is already in the bundle, even on a cold connection.
// The opaque painting covers it as soon as the browser has decoded it.
export function CoverImprint({ id }: { id: string }) {
  return (
    <svg className="cover-etching" viewBox="-110 -110 220 220" aria-hidden="true" fill="none" stroke="currentColor">
      <circle r="104" strokeWidth=".4" strokeDasharray=".5 2" />
      <circle r="97" strokeWidth=".3" />
      <circle r="81" strokeWidth=".5" strokeDasharray="9 4 2 4" />
      <path d="M0-110V-78M0 110V78M-110 0H-78M110 0H78" />
      <g strokeWidth=".85" strokeLinejoin="round" strokeLinecap="round">{prints[id]}</g>
    </svg>
  );
}

export function ProjectEngraving({ id }: { id: string }) {
  const print = prints[id];
  if (!print) return null;
  return (
    <svg aria-hidden="true" className="work-engraving" viewBox="-110 -110 220 220" fill="none" stroke="currentColor">
      <circle className="engraving-glass" r="76" />
      <circle r="71" opacity=".48" />
      <g className="engraving-vernier">
        <circle r="86" strokeWidth="6" strokeDasharray="1.2 3.8" pathLength="600" />
        <circle r="89" strokeWidth="12" strokeDasharray="1.8 23.2" pathLength="600" />
      </g>
      <g className="engraving-bearing">
        <path d="M73-38A82 82 0 0 1 73 38" strokeWidth="2" />
        <path d="M82-15Q83-1 96 0Q83 1 82 15Q81 1 68 0Q81-1 82-15Z" fill="currentColor" />
      </g>
      <path d="M-98 0H-76M76 0H98M0-76V-98M0 76V98" />
      <path d="M0-107L4-94L0-80L-4-94ZM0 107L4 94L0 80L-4 94Z" fill="currentColor" />
      <circle cx="-98" r="3" fill="currentColor" />
      <circle cx="98" r="3" fill="currentColor" />
      <g strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round">{print}</g>
    </svg>
  );
}
