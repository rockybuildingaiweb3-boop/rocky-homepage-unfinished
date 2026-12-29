export type Point = { x: number; y: number };

// A quadratic arc leaves the pen on an upstroke. On stacked layouts the
// control point stays on the right until the light has cleared the dedication.
export function reflectionAt(start: Point, end: Point, progress: number): Point {
  const t = Math.max(0, Math.min(1, progress));
  const u = 1 - t;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const stacked = dy < 0 && dx < 0;
  // The new title spans most of the distance between the pen and the edge.
  // Bow out first, then turn towards the drop above the last line of type.
  const cx = stacked ? start.x - dx * .35 : start.x + dx * .52;
  const cy = stacked ? start.y + dy * .82 : start.y - Math.min(80, dx * .28);
  return {
    x: u * u * start.x + 2 * u * t * cx + t * t * end.x,
    y: u * u * start.y + 2 * u * t * cy + t * t * end.y,
  };
}
