import { evaluateOrbitAtArcLength, type OrbitTrajectoryConfig } from './livingOrbitEngine';

// The viewBox stretches with the viewport. Transform the normal into screen
// space first, so the ticks stay perpendicular and have a constant pixel length.
export function orbitGraduations(
  orbit: OrbitTrajectoryConfig, width: number, height: number, intervals: number,
): string {
  if (width <= 0 || height <= 0 || intervals <= 0) return '';
  const segments: string[] = [];
  for (let i = 1; i < intervals; i++) {
    const { x, y, nx, ny } = evaluateOrbitAtArcLength(orbit, i / intervals);
    const dx = nx * height;
    const dy = ny * width;
    const length = i % 10 === 0 ? 10 : i % 5 === 0 ? 6.5 : 3.5;
    const factor = length / (Math.hypot(dx, dy) || 1);
    segments.push(`M${(x * 10).toFixed(1)} ${(y * 6.2).toFixed(1)}l${(dx * factor * 1000 / width).toFixed(2)} ${(dy * factor * 620 / height).toFixed(2)}`);
  }
  return segments.join('');
}
