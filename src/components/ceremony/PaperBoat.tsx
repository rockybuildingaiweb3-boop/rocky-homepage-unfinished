import { memo } from 'react';

export const PaperBoat = memo(function PaperBoat({ opening = false, garden = false }: { opening?: boolean; garden?: boolean }) {
  const id = opening ? 'first' : garden ? 'garden' : 'lake';
  return (
    <g strokeWidth=".7" stroke="#fff0ce" strokeLinejoin="round">
      <defs>
        <linearGradient id={id + 'hull'} x2=".8" y2="1">
          <stop stopColor="#aa6638" /><stop offset=".6" stopColor="#ffe9b8" /><stop offset="1" stopColor="#c89466"/>
        </linearGradient>
        <linearGradient id={id + 'keel'} x2="0" y2="1">
          <stop stopColor="#fff6d4"/><stop offset="1" stopColor="#b66a39"/>
        </linearGradient>
        <g id={id + 'paper-ship'}>
          <path d="M-42-9L0-2 42-9 28 12H-28Z" fill="#864229" />
          <path d="M-25 5L2-23 24 6Z" fill={'url(#' + id + 'hull)'} />
          <path d="M2-23L3 6 24 6Z" fill="#ffedc0" />
          <path d="M-42-9L-28 12H8Z" fill={'url(#' + id + 'keel)'} />
          <path d="M42-9L28 12H-28Z" fill={'url(#' + id + 'hull)'} />
        </g>
      </defs>
      <g className={opening ? 'opening-sail' : garden ? 'garden-sail' : 'arc-sail'}>
        <use href={'#' + id + 'paper-ship'} />
        <use href={'#' + id + 'paper-ship'} opacity=".34" transform="translate(0 24) scale(1 -.62)"/>
        <path d="M-65 14H62M-40 18H52M-30 23H41M-27 28H29M-34 33H19M-21 40H18" strokeDasharray="12 2 7 9 17 4" className={opening || garden ? 'opening-wake' : 'arc-wake'} />
      </g>
    </g>
  );
});
