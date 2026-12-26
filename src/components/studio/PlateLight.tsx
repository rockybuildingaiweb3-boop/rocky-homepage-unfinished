// Coordinates refer to each original 250 × 335 composition. The SVG and
// picture share a center crop, even when the mobile frame changes shape.
const highlights: Record<string, { lines: string[]; star: [number, number] }> = {
  'rocky-blog': {
    lines: ['M30 152 C63 178 111 144 110 215 Q131 198 161 193', 'M182 170 Q195 116 243 68'],
    star: [110, 215],
  },
  'aether-protocol': {
    lines: ['M28 99 Q191 181 207 145', 'M43 98 Q54 23 124 29 Q197 34 196 129'],
    star: [212, 90],
  },
  'neural-canvas': {
    lines: ['M44 247 C70 194 179 258 187 131 S-20 200 132 1', 'M44 247 C143 87 210 266 230 150'],
    star: [46, 248],
  },
  'quantum-vault': {
    lines: ['M41 140 Q71 52 135 63 Q188 53 220 104', 'M46 73 Q85 19 135 63'],
    star: [135, 63],
  },
  'veritas-identity': {
    lines: ['M106 261 L128 244 L134 209 L144 198 L183 179', 'M128 244 L151 224 L181 218 L197 206'],
    star: [134, 209],
  },
};

export function PlateLight({ id }: { id: string }) {
  const motif = highlights[id];
  if (!motif) return null;
  return (
    <svg className="plate-light" viewBox="0 0 250 335" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {motif.lines.map(line => <path key={line} d={line} pathLength="100" fill="none" stroke="currentColor" />)}
      <g transform={`translate(${motif.star.join(' ')})`}>
        <path d="M0-10Q.3-.2 7 0Q.3.2 0 10Q-.3.2-7 0Q-.3-.2 0-10" fill="currentColor" />
      </g>
    </svg>
  );
}
