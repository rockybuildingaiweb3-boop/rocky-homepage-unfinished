import { memo } from 'react';
import { MoonlitSky } from '../ceremony/MoonlitSky';

// The hairlines are drawn at the size of the sheet. Only the graduated ring rotates.
export const GardenPlate = memo(function GardenPlate() {
  return (
    <div className="garden-plate" aria-hidden="true">
      <MoonlitSky light="dawn" />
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
            <path d="M1 63V23L23 1H63M7 50V27L27 7H50" stroke="currentColor" strokeWidth=".8" />
            <path d="M1 1H20Q1 1 1 20ZM11 3Q11 11 19 11Q11 11 11 19Q11 11 3 11Q11 11 11 3Z" fill="currentColor" />
            <circle cx="21" cy="21" r="1.5" fill="currentColor" />
          </svg>
        ))}
        <div className="garden-head-rule"><i /></div>
        <div className="garden-margin verso">Vol. I · Living Digital Museum</div>
        <div className="garden-margin recto">Botanica × Astrolabe</div>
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

// Registered to the original 1920 × 1306 painting at half scale. Only the
// catching edges of the foreground petals are gilded, leaving the washes open.
const highlights = [
  'M144 536Q147 491 151 482C116 474 103 446 150 377Q164 371 165 395Q194 381 214 405M151 482Q181 457 182 407Q176 462 159 479Q183 474 210 442C222 428 233 419 241 404Q251 449 178 478',
  'M239 501Q252 449 261 431Q232 412 255 359Q275 312 287 309L291 324Q323 303 337 334M256 404Q254 362 285 321M272 432Q309 436 328 400',
  'M368 574L366 527Q331 518 325 467Q324 435 336 435Q343 442 344 459Q365 409 384 450L399 430Q413 425 425 466Q412 510 371 526M359 510Q353 481 397 445M343 460Q338 483 352 512',
  'M552 584L560 538C513 524 531 451 552 425Q561 418 573 427Q588 437 584 450L609 438C621 472 602 535 563 537M584 450Q565 495 566 519M609 449Q603 510 571 531',
  'M626 544L636 456C594 448 593 402 604 368Q611 337 630 360L638 365Q654 350 664 370C680 343 698 349 695 395Q691 441 642 456M616 439Q622 413 657 381Q664 420 645 447M670 434Q680 410 680 390',
  'M772 508L771 471Q732 471 723 425L715 374Q726 382 751 370M774 471Q842 465 820 378Q816 357 805 359M802 367Q827 416 807 448',
];

export const PetalGilding = memo(function PetalGilding() {
  return (
    <svg className="garden-gilding" viewBox="0 0 960 653" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="petal-foil" x1="0" y1="1" x2=".42" y2="0">
          <stop stopColor="#eeb874" stopOpacity="0" />
          <stop offset=".42" stopColor="#f9c16d" stopOpacity=".84" />
          <stop offset=".58" stopColor="#fffdde" />
          <stop offset=".8" stopColor="#f4b555" />
          <stop offset="1" stopColor="#fffbd9" />
        </linearGradient>
      </defs>
      <g stroke="url(#petal-foil)" strokeWidth=".86" strokeLinecap="round" strokeLinejoin="round">
        {highlights.map(path => <path key={path} d={path} pathLength="1" />)}
      </g>
      <g fill="#fff3b6">
        {[[150,377],[287,309],[399,430],[552,425],[664,370],[805,359]].map(([x,y]) => (
          <path key={x} transform={`translate(${x} ${y})`} d="M0-6Q.4-.4 4 0Q.4.4 0 6Q-.4.4-4 0Q-.4-.4 0-6Z" />
        ))}
      </g>
    </svg>
  );
});
