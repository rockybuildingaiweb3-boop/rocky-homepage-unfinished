import { memo, type RefObject } from 'react';
import { actMarkers } from '../../features/opening/timeline';
import { PaperBoat } from './PaperBoat';
import type { LoaderPhase } from './types';

interface CeremonyProgressProps {
  track: RefObject<HTMLDivElement | null>;
  displayProgress: number;
  phase: LoaderPhase;
  zh: boolean;
}

// One copperplate landscape, with a second impression reflected in the water.
const Shore = memo(function Shore() {
  return (
    <svg className="opening-shore" viewBox="0 -75 1000 113" preserveAspectRatio="none" aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth=".85" strokeLinejoin="round">
      <defs>
        <g id="first-shore">
          <path d="M0-46L39-39 55-43 96-27 124-30 170-17 228-35 245-32 274-39 317-24 350-23 403-12 503-5 608-21 676-17 689-20 767-8 821-12 896-42 938-40 1000-70V0H0Z" fill="#534053" opacity=".37"/>
          <path d="M0-28Q55-27 81-19L143-12 172-14 243-6 310-13 390-6 418-8 545-3 600-5 684-12 744-6 823-3 890-17 906-15 973-37 1000-38V0H0Z" fill="#231821" />
          <path d="M0-19L73-9 95-11 170-4H253M16-12L99-4M304-9L337-8 375-3M663-6L724-4M873-8L920-9 1000-30M920-5L977-12 1000-21" opacity=".7"/>
          <path d="M14-22H103M6-17H128M42-14H96M1-8H174M893-12H1000M936-20H1000M943-25H1000" strokeDasharray="2 3" opacity=".68"/>
        </g>
      </defs>
      <use href="#first-shore" />
      <use href="#first-shore" transform="scale(1 -.5)" opacity=".44"/>
      <path d="M18 3H213M4 7H187M80 13H137M31 17H98M280 5H355M687 4H781M730 9H903M823 16H986M913 23H1000" strokeDasharray="4 2 15 4 22 5 13 6"/>
    </svg>
  );
});

export const CeremonyProgress = memo(function CeremonyProgress({ displayProgress, phase, zh, track }: CeremonyProgressProps) {
  const chapter = phase === 'VOID' || phase === 'AWAKENING' || phase === 'EMERGENCE'
    ? 0 : phase === 'SIGNING' || phase === 'CONVERGENCE' ? 1 : 2;
  const act = (zh ? ['I · 玫瑰', 'II · 落款', 'III · 晨曦']
    : ['I · The rose', 'II · Signature', 'III · Dawn'])[chapter];

  return (
    <div className="opening-progress" role="progressbar" aria-label={zh ? '开场进度' : 'Opening sequence'} aria-valuetext={act + ' · ' + displayProgress + '%'}
      aria-valuenow={displayProgress} aria-valuemin={0} aria-valuemax={100}>
      <span key={chapter}>{act}</span>
      <div ref={track} className="opening-track">
        <Shore />
        {actMarkers.map(at => (
          <i key={at} style={{ left: at + '%' }} data-lit={displayProgress >= at} />
        ))}
        <div>
          <svg className="opening-boat" viewBox="-68 -34 136 80" fill="none" aria-hidden="true">
            <PaperBoat opening />
          </svg>
        </div>
      </div>
      <span>{displayProgress}%</span>
    </div>
  );
});
