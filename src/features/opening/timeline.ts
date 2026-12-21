// One clock for the ink, rose, progress bar and the CSS handoff. Sampling by
// elapsed time also gives the right finished strokes after a missed frame.
const signing = 2410;
const convergence = 4210;
const climax = 4910;
const silence = 5660;
export const ARRIVAL_MS = 5920;
export const HANDOFF_MS = 1180;
const exit = 6220;

const cues = [
  { at: 0, phase: 'VOID', percent: 1 },
  { at: 440, phase: 'AWAKENING', percent: 12 },
  { at: 1340, phase: 'EMERGENCE', percent: 28 },
  { at: signing, phase: 'SIGNING', percent: 48 },
  { at: convergence, phase: 'CONVERGENCE', percent: 76 },
  { at: climax, phase: 'CLIMAX', percent: 82 },
  { at: silence, phase: 'SILENCE', percent: 96 },
  { at: ARRIVAL_MS, phase: 'ARRIVAL', percent: 100 },
  { at: exit, phase: 'EXITING', percent: 100 },
  { at: exit + HANDOFF_MS, phase: 'COMPLETE', percent: 100 },
] as const;

export function getOpeningFrame(elapsed: number) {
  const ms = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
  const progress = (start: number, end: number) => Math.min(1, Math.max(0, (ms - start) / (end - start)));
  let index = 0;
  while (index + 1 < cues.length && ms >= cues[index + 1].at) index++;
  const cue = cues[index];
  const next = cues[index + 1];
  // A brief pause after the flourish gives the ink time to settle.
  const hold = cue.phase === 'CONVERGENCE' ? 300 : 0;
  const phaseProgress = next ? progress(cue.at + hold, next.at) : 1;
  const displayProgress = ms < ARRIVAL_MS
    ? Math.min(99, Math.round(cue.percent + phaseProgress * (next.percent - cue.percent)))
    : 100;

  return {
    phase: cue.phase,
    phaseProgress,
    displayProgress,
    strokeProgress: progress(signing, convergence),
    convergenceProgress: progress(convergence + 300, climax),
    climaxProgress: progress(climax, silence),
  };
}
