import { memo } from 'react';
import './chapter-arc.css';

interface ChapterArcProps {
  chapter: 'orbit' | 'contact';
}

// Use separate viewBoxes for the silk threads and the lunar engraving. The
// threads can stretch across a wide frame while the moon stays circular.
export const ChapterArc = memo(function ChapterArc({ chapter }: ChapterArcProps) {
  const closing = chapter === 'contact';
  const thread = closing
    ? 'M0 56 Q170 16 370 44 T630 44 Q830 16 1000 56'
    : 'M0 50 C200 112 284 4 500 50 S800-12 1000 50';
  return (
    <div className={`chapter-arc arc-${chapter}`} aria-hidden="true">
      <svg className="arc-threads" viewBox="0 0 1000 100" preserveAspectRatio="none" fill="none" stroke="currentColor">
        <path d={thread} opacity=".55" />
        <path d={thread} strokeDasharray="1 4" transform="translate(0 6)" opacity=".64" />
        <path d={thread} transform="translate(0 100) scale(1 -1)" opacity=".45" />
        <path d={thread} className="arc-glint" pathLength="1" strokeWidth="1.6" />
        <path d="M0 50H1000" opacity=".38" />
      </svg>
      <svg className="arc-moon" viewBox="-140 -48 280 96" fill="none" stroke="currentColor">
        <g className="arc-scale">
          <circle r="38" strokeDasharray=".22 .78" pathLength="72" strokeWidth="5" />
          <circle r="37" strokeDasharray=".05 .95" pathLength="12" strokeWidth="10" />
        </g>
        <circle r="31" fill="#09061a" strokeWidth=".8" />
        <circle r="27" strokeWidth=".6" opacity=".6" />
        {closing ? (
          <g className="arc-jewel">
            <path d="M0-18L13 0L0 18L-13 0Z" fill="#8f2742" />
            <path d="M0-18L-13 0H0L13 0L0 18Z" fill="#d96e73" stroke="none" />
            <path d="M0-18L8 0L0 18L-8 0Z" strokeWidth=".7" fill="#8f2742" />
            <path d="M0-13Q1-1 8 0Q1 1 0 13Q-1 1-8 0Q-1-1 0-13" fill="currentColor" />
          </g>
        ) : (
          <g className="arc-disc">
            <defs>
              <clipPath id="passage-moon"><circle r="17" /></clipPath>
            </defs>
            <circle r="17" fill="#fff4ce" stroke="none" />
            <g clipPath="url(#passage-moon)" fill="#09061a" stroke="none">
              <circle className="arc-shadow" r="17" />
              <g transform="scale(-1 1)"><circle className="arc-shadow waning" r="17" /></g>
            </g>
            <circle r="20" strokeDasharray="1 3" />
          </g>
        )}
        {[-1, 1].map(side => (
          <g key={side} transform={`scale(${side} 1)`}>
            <path d="M45 0H140" strokeWidth=".6" opacity=".6" />
            <path d="M64-9A9 9 0 0 0 64 9Z" fill="currentColor" />
            <circle cx="64" r="9" />
            <circle cx="98" r="7" />
            <path d="M98-7A7 7 0 0 0 98 7Q90 0 98-7" fill="currentColor" />
            <path d="M130-7Q131 0 136 0Q131 0 130 7Q129 0 124 0Q129 0 130-7" fill="currentColor" />
          </g>
        ))}
      </svg>
    </div>
  );
});
