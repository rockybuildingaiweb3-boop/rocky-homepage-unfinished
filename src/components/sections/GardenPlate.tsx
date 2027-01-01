import { memo, useState } from 'react';
import { GardenLake } from './GardenLake';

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
  'M28 245C32 124 185 173 192 46M60 229C87 69 219 180 229 86',
  'M76 279C126 204 153 270 187 224M221 204Q237 219 182 253',
  'M87 287C192 320 272 179 324 178M144 316C221 340 258 228 317 251',
  'M42 473Q104 445 126 554M131 565C236 546 195 463 263 470M152 492Q132 457 190 452',
  'M46 620Q67 510 119 637M114 648Q120 705 170 740',
  'M265 753C223 694 301 629 265 589M270 761C328 718 412 670 431 707',
  'M91 862C143 789 222 866 273 840M133 770Q204 714 228 820',
  'M1461 161C1577 154 1598 222 1636 249M1534 140Q1567 161 1596 108',
  'M1436 278C1495 301 1562 326 1619 261M1415 319Q1403 275 1464 276',
  'M1472 368C1474 440 1533 437 1592 544M1495 384Q1523 333 1559 377',
  'M1373 534C1406 488 1482 496 1534 527M1392 578C1430 510 1457 505 1505 519',
  'M1538 612Q1488 688 1474 691M1565 612C1629 635 1581 761 1667 819',
  'M1602 869C1628 811 1679 806 1738 727M1663 579Q1702 536 1766 526',
];
const square = [
  'M31 588C36 477 165 505 137 386M51 604C98 535 150 603 172 545',
  'M75 632C167 665 203 550 264 534M191 634Q237 544 290 605',
  'M79 861Q81 772 4 783M85 871C152 879 165 786 208 785M85 950Q140 997 127 1047',
  'M156 1078Q140 1044 199 1010M171 1093C207 1060 279 1019 309 1037M65 1193C174 1115 224 1257 263 1161',
  'M1061 517C1149 503 1189 549 1213 601M1147 499Q1179 496 1190 477',
  'M1016 624C1101 669 1174 654 1219 617M1000 637Q975 656 990 700',
  'M1054 721C1064 793 1116 794 1153 877M962 902C1017 834 1074 855 1162 892',
  'M1052 998Q1056 952 1117 932M1058 1090Q1087 1026 1170 1075M1169 1148Q1178 1242 1211 1246',
];
const portrait = [
  'M46 1067C58 936 189 990 151 867M80 999Q117 938 183 944',
  'M77 1104C147 1129 206 1003 252 994M142 1125Q224 1032 281 1080',
  'M56 1378Q47 1306 3 1301M68 1391C117 1400 168 1277 174 1296M61 1463Q120 1490 105 1553',
  'M70 1735Q40 1694 125 1666M79 1748C130 1719 197 1683 234 1690M17 1799Q96 1710 209 1823',
  'M657 1041Q762 1043 779 1112M701 1027Q715 1009 741 1003',
  'M624 1146Q695 1189 776 1136M584 1219Q551 1161 620 1146',
  'M647 1246C653 1333 710 1318 755 1405M548 1413C594 1347 672 1374 727 1397',
  'M668 1539Q662 1498 734 1462M720 1714C711 1611 825 1612 824 1545',
];

type Dew = readonly [number, number, number];
const plates: { style: string; box: string; veins: string[]; drops: Dew[] }[] = [
  {
    style: 'wide', box: '0 0 1774 887', veins: estuary,
    drops: [[184,191,6],[193,183,2],[128,306,3],[155,422,4],[170,430,2],[355,718,5],[374,720,2],
      [1556,271,6],[1544,275,2],[1483,392,4],[1533,536,5],[1528,548,2],[1504,663,3]],
  },
  {
    style: 'square', box: '0 0 1254 1254', veins: square,
    drops: [[140,541,6],[155,538,2],[106,815,3],[231,1058,6],[249,1052,2],
      [1125,631,6],[1135,622,2],[1079,751,4],[1054,884,5],[1046,893,2]],
  },
  {
    style: 'portrait', box: '0 0 852 1846', veins: portrait,
    drops: [[144,1029,7],[127,1034,3],[99,1245,4],[160,1716,7],[173,1706,3],
      [693,1152,6],[708,1156,2],[665,1302,4],[642,1395,7],[631,1409,3]],
  },
];

export const PetalGilding = memo(function PetalGilding() {
  return (
    <>
      {plates.map(({ style, box, veins, drops }) => (
        <svg key={style} viewBox={box} preserveAspectRatio="none"
          className={`garden-gilding ${style}`} aria-hidden="true" fill="none">
          <defs>
            <radialGradient id={`dew-${style}`} cx=".37" cy=".24" r=".74">
              <stop stopColor="#57282a" stopOpacity=".4" />
              <stop offset=".5" stopColor="#6b3930" stopOpacity=".22" />
              <stop offset=".87" stopColor="#fff6ce" stopOpacity=".88" />
              <stop offset="1" stopColor="#885649" stopOpacity=".76" />
            </radialGradient>
          </defs>
          <g stroke="currentColor" strokeLinecap="round" strokeWidth="1.3">
            {veins.map(path => <path key={path} d={path} pathLength="1" />)}
          </g>
          {drops.map(([x, y, r]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${r})`}>
              <ellipse cy=".28" rx="1.07" ry=".9" fill="#471a2c" opacity=".3" />
              <circle r="1" fill={`url(#dew-${style})`} />
              <circle className="dew-glint" cx="-.32" cy="-.49" r=".28" fill="#fff" />
            </g>
          ))}
        </svg>
      ))}
    </>
  );
});

// Keep the original watercolour available for old browsers and failed requests.
export const GardenArtwork = memo(function GardenArtwork({ prepareMoonrise = false, onLakeReady }: { prepareMoonrise?: boolean; onLakeReady?: () => void }) {
  const [failed, setFailed] = useState(false);
  const [useWebP, setUseWebP] = useState(false);
  const [printed, setPrinted] = useState(false);
  return (
    <>
      <picture data-printed={printed || failed}>
        {!failed && (
          <>
            {!useWebP && <source media="(aspect-ratio < 7/10)" srcSet="/assets/imgs/garden-estuary-portrait.avif" type="image/avif" />}
            <source media="(aspect-ratio < 7/10)" srcSet="/assets/imgs/garden-estuary-portrait.webp" type="image/webp" />
            <source media="(aspect-ratio < 7/5)" srcSet="/assets/imgs/garden-estuary-square.webp" type="image/webp" />
            <source srcSet="/assets/imgs/garden-estuary.webp" type="image/webp" />
          </>
        )}
        <img src="/assets/imgs/home-back.jpg" alt="" width={1920} height={1306}
          key={failed ? 'fallback' : 'estuary'} fetchPriority="high" loading="eager" decoding="async"
          onLoad={() => setPrinted(true)} onError={event => {
            if (!useWebP && event.currentTarget.currentSrc.endsWith('.avif')) setUseWebP(true);
            else setFailed(true);
          }} draggable={false} className={failed ? 'garden-art garden-fallback' : 'garden-art'} />
      </picture>
      {!failed && (
        <>
          {/* Let the base painting arrive before spending bandwidth on its reflection. */}
          {printed && <GardenLake onLakeReady={onLakeReady} prepareMoonrise={prepareMoonrise} />}
          <PetalGilding />
        </>
      )}
    </>
  );
});
