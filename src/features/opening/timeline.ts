// One clock for the ink, rose, progress bar and the CSS handoff. Sampling by
// elapsed time also gives the right finished strokes after a missed frame.
const signing = 1750;
const convergence = 3590;
export const DEW_MS = 4230;
const climax = DEW_MS;
const silence = 4930;
export const ARRIVAL_MS = 5150;
export const HANDOFF_MS = 1250;
export const EXIT_MS = 5350;
export const COMPLETE_MS = EXIT_MS + HANDOFF_MS;

const cues = [
  { at: 0, phase: 'VOID', percent: 0 },
  { at: 240, phase: 'AWAKENING', percent: 5 },
  { at: 890, phase: 'EMERGENCE', percent: 17 },
  { at: signing, phase: 'SIGNING', percent: 34 },
  { at: convergence, phase: 'CONVERGENCE', percent: 70 },
  { at: climax, phase: 'CLIMAX', percent: 82 },
  { at: silence, phase: 'SILENCE', percent: 96 },
  { at: ARRIVAL_MS, phase: 'ARRIVAL', percent: 100 },
  { at: EXIT_MS, phase: 'EXITING', percent: 100 },
  { at: COMPLETE_MS, phase: 'COMPLETE', percent: 100 },
] as const;

// One short still after the last stroke. Seeking exactly to this mark
// starts the still, rather than skipping forward to the flying reflection.
const penRest = 180;
export function openingTimeAt(percent: number) {
  if (!Number.isFinite(percent) || percent <= 0) return 0;
  if (percent >= 100) return ARRIVAL_MS;
  const end = cues.findIndex(cue => cue.percent >= percent);
  const a = cues[end - 1], b = cues[end];
  const start = a.at + (a.phase === 'CONVERGENCE' ? penRest : 0);
  return start + (b.at - start) * (percent - a.percent) / (b.percent - a.percent);
}

export const actMarkers = cues.filter(cue => cue.at === signing || cue.at === climax).map(cue => cue.percent);

export function getOpeningFrame(elapsed: number) {
  const ms = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
  const progress = (start: number, end: number) => Math.min(1, Math.max(0, (ms - start) / (end - start)));
  let index = 0;
  while (index + 1 < cues.length && ms >= cues[index + 1].at) index++;
  const cue = cues[index];
  const next = cues[index + 1];
  // A brief pause after the flourish gives the ink time to settle.
  const hold = cue.phase === 'CONVERGENCE' ? penRest : 0;
  const phaseProgress = next ? progress(cue.at + hold, next.at) : 1;
  const crossing = ms < ARRIVAL_MS && next ? cue.percent + phaseProgress * (next.percent - cue.percent) : 100;
  const displayProgress = ms < ARRIVAL_MS ? Math.min(99, Math.round(crossing)) : 100;

  return {
    phase: cue.phase,
    phaseProgress,
    displayProgress,
    crossing,
    strokeProgress: progress(signing, convergence),
    convergenceProgress: progress(convergence + penRest, climax),
    climaxProgress: progress(climax, silence),
  };
}
