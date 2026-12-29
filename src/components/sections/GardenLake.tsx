import { memo, useState } from 'react';
import { STUDIO_PROJECTS } from '../../data/studioProjects';
import { studioStories, studioThumbnail } from '../../data/studioStories';
import './garden-lake.css';

// Only the 12 kB first proof, once the watercolour and its reflection
// have arrived. The gallery still owns all full-resolution requests.
function warmFirstProof() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData || location.hash || !matchMedia('(pointer: coarse)').matches) return;
  const art = studioStories[STUDIO_PROJECTS[0]?.id]?.object;
  if (!art) return;
  const proof = new Image();
  proof.fetchPriority = 'low';
  proof.src = studioThumbnail(art);
}

const sizes = '(aspect-ratio < 7/10) 91vw, (aspect-ratio < 7/5) 75vw, 64vw';

// The two paintings have the same horizon. An unavailable layer stays hidden
// so the garden underneath can always carry the scene on its own.
export const GardenLake = memo(function GardenLake({ prepareMoonrise }: { prepareMoonrise: boolean }) {
  const [day, setDay] = useState(false);
  const [night, setNight] = useState(false);
  return (
    <div className="garden-lake" aria-hidden="true" data-day={day} data-night={night}>
      <img alt="" className="lake-day" fetchPriority="high" width={2172} height={724} decoding="async" draggable={false}
        src="/assets/imgs/garden-lake-1086.webp" sizes={sizes}
        srcSet="/assets/imgs/garden-lake-1086.webp 1086w, /assets/imgs/garden-lake-2172.webp 2172w"
        onLoad={() => { setDay(true); warmFirstProof(); }} onError={() => setDay(false)} />
      {prepareMoonrise && (
        <img alt="" className="lake-night" fetchPriority="high" width={2172} height={724} decoding="async" draggable={false}
          src="/assets/imgs/garden-moonrise-1086.webp" sizes={sizes}
          srcSet="/assets/imgs/garden-moonrise-1086.webp 1086w, /assets/imgs/garden-moonrise-2172.webp 2172w"
          onLoad={() => setNight(true)} onError={() => setNight(false)} />
      )}
      {/* Broken highlights follow the reflected light on both paintings. */}
      <svg viewBox="0 0 2172 724" preserveAspectRatio="none" fill="none">
        <g className="lake-lanterns" fill="#ffe099">
          <circle cx="726" cy="530" r="4" />
          <circle cx="1666" cy="473" r="5" />
        </g>
        <g className="lake-ripples" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path strokeDasharray="4 7 17 3 3 2 8 9" d="M1022 510h127m-126 7h9m42 3h40m-167 6h98m-50 14h70m8-2h12m34-5h55m-129 22h28m25 4h77m-236 9h91m20 16h28m-103 9h38m80 18h26m-63 15h22" />
          <path strokeDasharray="9 5 3 10 6 2" d="M913 538h63m90-7h33m-21 15h45m32 0h37m-146 6h14m-67 8h35m53 8h37m28-1h43m-8 10h101m-246 1h55m23 18h17m-71 13h38m68 3h55m-207 22h93" />
          <path strokeDasharray="3 4 12 9 4 2 2 5" d="M1058 499h88m-207 14h44m146 8h102m-137 15h47m-202 11h18m26 0h39m68 13h12m-38 16h33m-64 11h18m60 9h49m-114 8h18m-166 11h59m42 31h41" />
        </g>
      </svg>
    </div>
  );
});
