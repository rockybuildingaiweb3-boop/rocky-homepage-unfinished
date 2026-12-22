import { memo } from 'react';
import type { LoaderPhase } from './types';

interface CeremonyProgressProps {
  displayProgress: number;
  phase: LoaderPhase;
}

export const CeremonyProgress = memo(function CeremonyProgress({ displayProgress, phase }: CeremonyProgressProps) {
  const act = phase === 'VOID' || phase === 'AWAKENING' || phase === 'EMERGENCE'
    ? 'I · The rose'
    : phase === 'SIGNING' || phase === 'CONVERGENCE' ? 'II · Signature' : 'III · Dawn';

  return (
    <div className="opening-progress" role="progressbar" aria-label="Opening sequence"
      aria-valuenow={displayProgress} aria-valuemin={0} aria-valuemax={100}>
      <span key={act}>{act}</span>
      <div className="opening-track">
        <div style={{ width: `${displayProgress}%` }} />
      </div>
      <span>{displayProgress}%</span>
    </div>
  );
});
