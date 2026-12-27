import { memo } from 'react';
import type { LoaderPhase } from './types';

interface CeremonyProgressProps {
  displayProgress: number;
  phase: LoaderPhase;
  zh: boolean;
}

export const CeremonyProgress = memo(function CeremonyProgress({ displayProgress, phase, zh }: CeremonyProgressProps) {
  const act = phase === 'VOID' || phase === 'AWAKENING' || phase === 'EMERGENCE'
    ? (zh ? 'I · 玫瑰' : 'I · The rose')
    : phase === 'SIGNING' || phase === 'CONVERGENCE' ? (zh ? 'II · 落款' : 'II · Signature') : (zh ? 'III · 晨曦' : 'III · Dawn');

  return (
    <div className="opening-progress" role="progressbar" aria-label={zh ? '开场进度' : 'Opening sequence'} aria-valuetext={act + ' · ' + displayProgress + '%'}
      aria-valuenow={displayProgress} aria-valuemin={0} aria-valuemax={100}>
      <span key={act}>{act}</span>
      <div className="opening-track">
        <div style={{ width: `${displayProgress}%` }} />
      </div>
      <span>{displayProgress}%</span>
    </div>
  );
});
