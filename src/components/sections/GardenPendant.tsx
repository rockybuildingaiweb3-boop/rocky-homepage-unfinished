// Both faces share the bezel. Only the small enamel centre changes with the light.
export function GardenPendant({ moonlit }: { moonlit: boolean }) {
  return (
    <svg viewBox="-108 -108 216 216" className="garden-luminary" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="pendant-gold" x2=".71" y2="1">
          <stop stopColor="#6d381d" />
          <stop offset=".18" stopColor="#ffdc8d" />
          <stop offset=".29" stopColor="#fff5ce" />
          <stop offset=".44" stopColor="#c58240" />
          <stop offset=".57" stopColor="#80441e" />
          <stop offset=".76" stopColor="#ffe6a4" />
          <stop offset=".89" stopColor="#fff3c4" />
          <stop offset="1" stopColor="#9e5228" />
        </linearGradient>
        <radialGradient id="pendant-glass" cx=".32" cy=".19" r=".86">
          <stop stopColor={moonlit ? '#a8502d' : '#435892'} />
          <stop offset=".58" stopColor={moonlit ? '#661d32' : '#1b1e48'} />
          <stop offset="1" stopColor="#100921" />
        </radialGradient>
        <radialGradient id="pendant-pearl" cx=".29" cy=".24" r=".81">
          <stop stopColor="#fff" />
          <stop offset=".52" stopColor="#fff2c4" />
          <stop offset=".88" stopColor="#efb966" />
          <stop offset="1" stopColor="#af672d" />
        </radialGradient>
        <path id="pendant-star" d="M0-20Q2-2 14 0Q2 2 0 20Q-2 2-14 0Q-2-2 0-20Z" />
      </defs>
      <g className="luminary-orbit">
        <ellipse rx="108" ry="31" transform="rotate(-26)" stroke="#693b23" strokeWidth="2.5" />
        <ellipse rx="108" ry="31" transform="rotate(-26)" stroke="url(#pendant-gold)" strokeWidth="1.65" />
        <circle cx="96" cy="-47" r="6" fill="url(#pendant-pearl)" stroke="#884620" />
        <circle cx="-80" cy="55" r="4.5" fill="url(#pendant-pearl)" stroke="#884620" />
      </g>
      <circle r="70" fill="#512a19" stroke="url(#pendant-gold)" strokeWidth="3" />
      <circle r="66" stroke="url(#pendant-gold)" strokeWidth="6" />
      <circle r="66" pathLength="108" strokeDasharray=".24 .76" stroke="#341820" strokeWidth="6" opacity=".76" />
      <circle r="61" fill="url(#pendant-glass)" stroke="url(#pendant-gold)" strokeWidth="3" />
      <g className="luminary-scale" stroke="url(#pendant-gold)">
        <circle r="54" pathLength="60" strokeDasharray=".28 .72" strokeWidth="4.5" />
        <circle r="54" pathLength="12" strokeDasharray=".065 .935" strokeWidth="10" />
      </g>
      {moonlit ? (
        <g className="luminary-sun">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} transform={`rotate(${i * 30})`} fill="url(#pendant-gold)"
              d="M-4-24Q1-35 0-46Q1-38 4-24ZM5-24Q10-33 9-38Q12-30 9-23Z" />
          ))}
          <circle r="22" fill="url(#pendant-pearl)" stroke="#ffdd99" strokeWidth="2" />
        </g>
      ) : (
        <g className="luminary-moon">
          <path d="M-5-43A43 43 0 1 0 42 9A37 37 0 0 1-5-43Z"
            fill="url(#pendant-pearl)" stroke="url(#pendant-gold)" strokeWidth="3" />
          <path d="M-26-31A41 41 0 0 0 15 37M-10-41A39 39 0 0 0 40 13"
            stroke="#fffdf0" strokeWidth="2.2" />
          <use href="#pendant-star" x="17" y="-15" fill="url(#pendant-pearl)" />
          <path d="M11-22L23-8M23-22L11-8" stroke="#ffde8e" strokeWidth="1.6" />
          <circle cx="34" cy="-3" r="2.6" fill="#ffeac5" />
          <circle cx="-2" cy="-23" r="2" fill="#ffdd92" />
          <circle cy="2" r="2.8" fill="#ffdd92" />
        </g>
      )}
      <path d="M-55-5A55 55 0 0 1 46-30Q-14-37-55-5" fill="#fff" opacity=".12" />
      <use href="#pendant-star" className="luminary-glint" x="-46" y="-47" fill="#fffbe0" />
    </svg>
  );
}
