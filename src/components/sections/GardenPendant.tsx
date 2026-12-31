// Two exposures of the same lunar print give the crescent a crisp terminator.
export function GardenPendant({ moonlit }: { moonlit: boolean }) {
  return (
    <svg viewBox="-70 -62 140 124" className="garden-luminary" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="pendant-rim" x2=".78" y2="1">
          <stop stopColor="#744227" /><stop offset=".22" stopColor="#fff6cc" />
          <stop offset=".48" stopColor="#ae7544" /><stop offset=".76" stopColor="#ffdf9b" />
          <stop offset="1" stopColor="#744529" />
        </linearGradient>
        <radialGradient id="pendant-sky" cx=".76" cy=".16" r=".85">
          <stop stopColor="#49486b" /><stop offset=".55" stopColor="#1c203c" />
          <stop offset="1" stopColor="#120f21" />
        </radialGradient>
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
      <g className="pendant-case">
        <circle cy="1.7" r="39" fill="#714934" />
        <circle r="39" stroke="url(#pendant-rim)" strokeWidth="3.6" fill="url(#pendant-sky)" />
        <circle r="35.7" stroke="#ffd48a" strokeWidth=".7" />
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
          <g transform="scale(.88)" clipPath="url(#garden-terminator)">
            <circle r="38" fill="url(#pendant-rim)" />
            <use href="#garden-lunar-print" className="luminary-crescent" />
          </g>
          <path d="M-8-32A31.2 31.2 0 0 0 32 8" stroke="#ffe9ae" strokeWidth="1.3" />
          <g fill="#ffe4a4">
            <use href="#garden-north-star" x="8" y="-10" />
            <circle cx="22" cy="-5" r="1.6" />
            <circle cx="17" cy="-17" r="1" />
            <circle cx="1" cy="-22" r="1.3" />
          </g>
        </g>
      )}
      <use href="#garden-north-star" fill="currentColor" x="-32" y="-35" />
      <use href="#garden-north-star" fill="currentColor" x="35" y="34" />
    </svg>
  );
}
