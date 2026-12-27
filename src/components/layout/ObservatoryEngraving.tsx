import { memo } from 'react';

// A line engraving of the same dome and shore, printed on the reverse.
export const ObservatoryEngraving = memo(function ObservatoryEngraving() {
  return (
    <svg className="observatory-engraving" aria-hidden="true" viewBox="0 0 236 82"
      fill="none" stroke="currentColor" strokeWidth=".87" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <path id="cypress" d="M0 0V-7Q-6-9 0-39Q5-9 0-7M0-7L1-24M-2-9L0-30" />
      </defs>
      <g opacity=".74">
        <path d="M4 58Q16 53 28 54L46 42L53 44L60 40L71 47L79 46L88 50M9 60H59M16 61L37 57L52 49L61 51L72 50M36 53L47 44L44 49L58 42M171 54L198 42L207 48L214 47L230 55M187 54L199 45L197 49L203 47M191 55L202 50L215 52L220 56" />
        <path d="M53 17A8 8 0 1 0 64 26A7 7 0 0 1 53 17ZM64 16Q64 20 68 20Q64 20 64 24Q64 20 60 20Q64 20 64 16" fill="currentColor" />
        <path d="M77 12h1M38 31h1M87 18h1M178 17h1M190 27h1M195 14h1M167 9h1" strokeWidth="1.6" />
      </g>
      <use href="#cypress" transform="translate(75 58) scale(.85)" />
      <use href="#cypress" transform="translate(84 56) scale(.57)" />
      <use href="#cypress" transform="translate(163 54) scale(1.03)" />
      <use href="#cypress" transform="translate(172 57) scale(.74)" />
      <path d="M42 66L52 62L70 59L85 52H115L122 50L143 51L154 54L171 56L181 61L195 65M85 52V42L99 35L120 38V52M81 42H120M100 35L107 42V52M94 52V47A3 3 0 0 1 100 47V52M88 45V48M111 45V48M115 45V48" />
      <path d="M120 51V32H117V29H153V32H150V52M120 29A15 15 0 0 1 150 29M125 29Q125 14 135 14Q144 14 144 29M130 29Q130 14 135 14Q138 14 138 29M135 14V8M120 35H150M121 37H128M121 39H126M121 41H123M133 46V40A2 2 0 0 1 137 40V46ZM143 45V39M146 45V39M146 50H150" />
      <path d="M141 15Q149 20 149 29H145Q145 20 141 15M89 41L100 36L105 41Z" fill="currentColor" />
      <path d="M66 64L80 58L73 64L88 56L81 64L97 56L88 63L104 56L94 65L114 55L102 65L121 54L112 64L128 54L120 63L138 55L129 64L146 56L139 64L155 57L150 64L163 58L158 64L168 61L166 64H174" strokeWidth="1.45" />
      <path d="M8 66H228M25 69H135M144 69H206M61 72H179M82 75H159M100 78H141" strokeDasharray="4 2 17 3 8 1" />
    </svg>
  );
});
