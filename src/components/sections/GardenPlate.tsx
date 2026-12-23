import { memo, useState } from 'react';

// The hairlines are drawn at the size of the sheet. Only the graduated ring rotates.
export const GardenPlate = memo(function GardenPlate() {
  return (
    <div className="garden-plate" aria-hidden="true">
      <div className="garden-sky">
        <svg viewBox="-510 -510 1020 1020" fill="none" stroke="currentColor">
          <circle r="494" />
          <circle r="477" />
          <circle r="458" strokeDasharray="1 5" />
          <g className="garden-graduations">
            <circle r="490" pathLength="720" strokeWidth="6" strokeDasharray=".16 .84" />
            <circle r="487" pathLength="144" strokeWidth="12" strokeDasharray=".05 .95" />
            <circle r="483" pathLength="24" strokeWidth="19" strokeDasharray=".01 .99" />
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} transform={`rotate(${i * 30})`} fill="currentColor"
                d="M0-507Q1-494 8-494Q1-493 0-481Q-1-493-8-494Q-1-494 0-507Z" />
            ))}
          </g>
          <ellipse rx="316" ry="562" transform="rotate(49)" />
          <ellipse rx="316" ry="562" transform="rotate(-49)" />
          <path d="M-510-100Q0-830 510-100M-510-84Q0-814 510-84" strokeWidth=".7" />
        </svg>
      </div>
      <div className="garden-frame">
        {['nw', 'ne', 'se', 'sw'].map((corner) => (
          <svg key={corner} className={`garden-corner ${corner}`} viewBox="0 0 64 64" fill="none">
            <path d="M1 64V1H64M6 48V38Q6 6 38 6H48M1 35Q4 4 35 1" stroke="currentColor" strokeWidth=".8" />
            <path d="M10 1Q10 10 19 10Q10 10 10 19Q10 10 1 10Q10 10 10 1Z" fill="currentColor" />
            <circle cx="16" cy="16" r="1.5" fill="currentColor" />
          </svg>
        ))}
        <div className="garden-head-rule"><i /></div>
        <div className="garden-margin verso" />
        <div className="garden-margin recto" />
      </div>
    </div>
  );
});

// Fine tulip engravings at the ends of the signature, mirrored from a single stem.
export function TulipEngraving() {
  return (
    <svg className="garden-tulip" viewBox="0 0 130 58" fill="none" stroke="currentColor"
      strokeWidth=".95" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M125 44C80 44 66 46 35 25M92 44C68 42 48 45 16 36C38 50 58 48 77 44" />
      <path d="M81 43Q64 41 56 18Q72 25 76 41M60 23Q67 31 70 39M27 40Q43 45 60 44" />
      <path d="M35 25C27 29 16 22 10 8Q17 12 22 11Q27 13 35 25ZM35 25Q36 9 18 4Q21 7 22 11M16 10L14 5L20 8" />
      <path d="M16 14Q25 24 35 25M23 15Q30 22 32 23M26 11Q32 17 33 22" strokeWidth=".6" />
      <path d="M93 27Q93 34 99 34Q93 34 93 41Q93 34 87 34Q93 34 93 27Z" fill="currentColor" stroke="none" />
      <circle cx="128" cy="44" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

// Gild a few veins only, tracing each painting in its native coordinate space.
const estuary = [
  'M11 390Q14 353 39 337C96 309 160 241 180 163M47 320C24 280 2 241 17 208C41 162 125 125 114 74',
  'M342 322C368 317 348 294 335 279C346 273 356 265 350 253M247 186Q264 158 284 157L309 161',
  'M49 576C71 571 116 589 171 569C234 548 219 481 243 432M102 569Q126 537 118 502',
  'M229 786Q292 787 330 754Q382 692 442 707M391 721Q378 655 361 642',
  'M1683 245C1597 201 1484 360 1388 314M1646 124C1654 159 1671 176 1664 192M1476 244C1442 254 1410 248 1408 220',
  'M1683 473C1640 515 1576 495 1529 445C1466 391 1403 426 1398 457M1561 542C1526 570 1458 576 1443 563',
  'M1552 608C1510 610 1468 661 1472 689M1693 844Q1639 733 1664 588',
];
const square = [
  'M37 614Q14 572 55 514Q103 473 91 407M75 638Q153 664 196 612M247 600Q297 579 290 621',
  'M21 813Q89 837 90 752M92 876Q148 872 192 829M163 1092Q159 1050 218 1007',
  'M1076 534Q1110 524 1155 555M1033 631Q1132 679 1209 626M1033 774Q1000 750 1040 725',
  'M1164 888C1129 885 1089 829 1017 863M1068 1009Q1085 981 1108 946',
];
const portrait = [
  'M10 1100Q88 1068 110 970M154 954Q162 930 184 917M168 1093Q237 1097 255 1035',
  'M5 1385Q78 1423 131 1374M56 1581Q36 1540 66 1487M127 1766Q160 1738 229 1716',
  'M811 1110C764 1121 715 1210 593 1176M778 1017Q780 1003 762 993',
  'M821 1342C765 1405 725 1286 642 1293M725 1415Q673 1466 584 1424M742 1484Q706 1467 659 1548',
];

export const PetalGilding = memo(function PetalGilding() {
  return (
    <>
      {[
        { style: 'wide', box: '0 0 1774 887', veins: estuary },
        { style: 'square', box: '0 0 1254 1254', veins: square },
        { style: 'portrait', box: '0 0 852 1846', veins: portrait },
      ].map(({ style, box, veins }) => (
        <svg key={style} viewBox={box} preserveAspectRatio="none"
          className={`garden-gilding ${style}`} aria-hidden="true" fill="none">
          <g stroke="currentColor" strokeLinecap="round" strokeWidth="1.25">
            {veins.map(path => <path key={path} d={path} pathLength="1" />)}
          </g>
        </svg>
      ))}
      <span className="garden-reflection" aria-hidden="true" />
    </>
  );
});

// Keep the original watercolour available for old browsers and failed requests.
export const GardenArtwork = memo(function GardenArtwork() {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <picture>
        {!failed && (
          <>
            <source media="(aspect-ratio < 7/10)" srcSet="/assets/imgs/garden-estuary-portrait.webp" type="image/webp" />
            <source media="(aspect-ratio < 7/5)" srcSet="/assets/imgs/garden-estuary-square.webp" type="image/webp" />
            <source srcSet="/assets/imgs/garden-estuary.webp" type="image/webp" />
          </>
        )}
        <img src="/assets/imgs/home-back.jpg" alt="" width={1920} height={1306}
          key={failed ? 'fallback' : 'estuary'} fetchPriority="high" loading="eager" decoding="async"
          onError={() => setFailed(true)} draggable={false} className={failed ? 'garden-art garden-fallback' : 'garden-art'} />
      </picture>
      {!failed && <PetalGilding />}
    </>
  );
});
