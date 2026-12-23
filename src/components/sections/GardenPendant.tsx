// Two exposures of the same lunar print give the crescent a crisp terminator.
export function GardenPendant({ moonlit }: { moonlit: boolean }) {
  return (
    <svg viewBox="-70 -62 140 124" className="garden-luminary" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="garden-sun" cx=".38" cy=".35" r=".72">
          <stop stopColor="#fffdf2" />
          <stop offset=".74" stopColor="#f3dcac" />
          <stop offset="1" stopColor="#c99f6a" />
        </radialGradient>
        <clipPath id="garden-terminator">
          <path d="M-9-36.5A37.6 37.6 0 1 0 36.5 9A35.4 35.4 0 0 1-9-36.5Z" />
        </clipPath>
        <image id="garden-lunar-print" href="/assets/imgs/garden-luna.webp" x="-39" y="-39" width="78" height="78" />
        <path id="garden-north-star" d="M0-11Q.5-1 7 0Q.5 1 0 11Q-.5 1-7 0Q-.5-1 0-11Z" />
      </defs>
      <g stroke="currentColor" strokeWidth=".9">
        <circle r="44" strokeDasharray=".9 4.2" />
        <path d="M-37-31A48 48 0 0 1 29-38M36 32A48 48 0 0 1-33 35" />
      </g>
      <g className="luminary-orbit" stroke="currentColor" strokeWidth=".9">
        <path d="M-33-10C-111 56 38 23 61-22Q69-39 34-30" />
        <circle cx="-58" cy="27" r="2.6" fill="currentColor" />
        <circle cx="57" cy="-30" r="2" fill="currentColor" />
      </g>
      {moonlit ? (
        <g className="luminary-sun">
          <circle r="22" fill="url(#garden-sun)" />
          <circle r="25" stroke="currentColor" />
          <circle r="31" stroke="currentColor" pathLength="48" strokeDasharray=".18 .82" strokeWidth="7" />
          <circle r="34" stroke="currentColor" pathLength="16" strokeDasharray=".09 .91" strokeWidth="13" />
        </g>
      ) : (
        <g className="luminary-moon">
          <circle r="37.7" fill="#f3e8d3" stroke="currentColor" />
          <use href="#garden-lunar-print" opacity=".13" />
          <use href="#garden-lunar-print" className="luminary-crescent" clipPath="url(#garden-terminator)" />
          <use href="#garden-north-star" x="9" y="-10" fill="currentColor" />
          <circle cx="23" cy="-7" r="1.5" fill="currentColor" />
        </g>
      )}
      <use href="#garden-north-star" fill="currentColor" x="-32" y="-35" />
      <use href="#garden-north-star" fill="currentColor" x="35" y="34" />
    </svg>
  );
}
