import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { SIGNATURE_STROKE_DEFS, INITIAL_PEN_COORDINATES, computeStrokeProgressWindows } from './signatureGeometry';

interface CeremonySignatureProps {
  progress: number;
  convergenceProgress: number;
}

// A dash pattern restarts at every SVG moveto. Measure the two parts of
// each k separately so the flourish waits for the stem.
const strokes = SIGNATURE_STROKE_DEFS.map(({ pathD, id }) => ({
  id, parts: pathD.split(/(?=M)/),
}));
const approach = .115;

export const CeremonySignature = memo(function CeremonySignature({ progress, convergenceProgress }: CeremonySignatureProps) {
  const ink = useRef<SVGGElement>(null);
  const [paths, setPaths] = useState<SVGPathElement[][]>([]);
  useLayoutEffect(() => {
    if (ink.current) {
      setPaths(Array.from(ink.current.children, group => Array.from(group.querySelectorAll('path'))));
    }
  }, []);

  const { windows, totalDuration, lengths } = useMemo(() => {
    const lengths = strokes.map(({ parts }, i) => parts.map((_, j) =>
      paths[i]?.[j].getTotalLength?.() || SIGNATURE_STROKE_DEFS[i].approxLength / parts.length
    ));
    const totals = lengths.map(parts => parts.reduce((sum, len) => sum + len, 0));
    return { ...computeStrokeProgressWindows(totals), lengths };
  }, [paths]);

  const time = (progress - approach) / (1 - approach) * totalDuration;
  let tip: { x: number; y: number } | undefined;
  if (progress > 0 && progress < approach) {
    const t = progress / approach;
    tip = {
      x: 575 + (INITIAL_PEN_COORDINATES.x - 575) * (1 - Math.cos(Math.PI * t)) / 2,
      y: INITIAL_PEN_COORDINATES.y * t * t,
    };
  }

  const letters = strokes.map(({ id, parts }, i) => {
    const stroke = windows[i];
    const t = Math.min(1, Math.max(0, (time - stroke.startTime) / stroke.strokeDuration));
    // Ease into each stroke, then release pressure on the upstroke.
    let distance = (t - .055 * Math.sin(2 * Math.PI * t)) * stroke.length;
    return (
      <g key={id}>
        {parts.map((d, j) => {
          const length = lengths[i][j];
          const drawn = Math.min(length, Math.max(0, distance));
          if (distance > 0 && distance < length && progress < 1) {
            tip = paths[i]?.[j].getPointAtLength?.(drawn);
          }
          distance -= length;
          return <path key={j} d={d} opacity={drawn > 0 ? 1 : 0}
            strokeDasharray={drawn < length ? `${drawn} ${length + 1}` : undefined} />;
        })}
      </g>
    );
  });

  return (
    <svg viewBox="0 0 1150 360" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="prelude-ink" gradientUnits="userSpaceOnUse" x1="50" x2="1100">
          <stop stopColor="#edbb77" /><stop offset=".21" stopColor="#fff9de" />
          <stop offset=".35" stopColor="#ecc38b" /><stop offset=".56" stopColor="#fff9da" />
          <stop offset=".82" stopColor="#edbf8a" /><stop offset="1" stopColor="#fff8eb" />
        </linearGradient>
        <radialGradient id="prelude-nib">
          <stop stopColor="#fff" /><stop offset=".2" stopColor="#ffeabb" />
          <stop offset="1" stopColor="#ff972b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g strokeLinecap="round" strokeLinejoin="round">
        <g id="prelude-script" ref={ink}>{letters}</g>
        {/* A slant-cut nib lays a wider edge on descenders. */}
        <use href="#prelude-script" className="opening-gilt" x="2.5" y="-.8" />
      </g>
      {tip && <circle cx={tip.x} cy={tip.y} r="19" fill="url(#prelude-nib)" />}
      {convergenceProgress > 0 && convergenceProgress < 1 && (
        <circle cx={1100 - convergenceProgress * 525} cy={174 * (1 - convergenceProgress) ** 2}
          r="15" fill="url(#prelude-nib)" opacity={1 - convergenceProgress} />
      )}
    </svg>
  );
});
