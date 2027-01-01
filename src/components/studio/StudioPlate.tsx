import { studioStories, studioThumbnail, type PaperObject } from '../../data/studioStories';
import { ProjectEngraving } from './ProjectEngraving';
import { PlateLight } from './PlateLight';
import { useState, type Ref } from 'react';
import type { StudioProject } from '../../types';

interface PlateProps {
  project: StudioProject;
  imageRef?: Ref<HTMLImageElement>;
  ready?: boolean;
  eager?: boolean;
  requestFull?: boolean;
  onSettled?: (id: string) => void;
  light?: boolean;
  art?: PaperObject;
}

// The rail, directory and slow-network proof use the very same crop.
export function StudioProof({ project, ready = true }: PlateProps) {
  const art = studioStories[project.id]?.object;
  const [missing, setMissing] = useState(false);
  return <picture data-numbered={missing || undefined} aria-hidden="true"><img alt="" width="224" height="224" draggable={false} fetchPriority="low"
    onError={() => { if (ready) setMissing(true); }}
    onLoad={() => setMissing(false)}
    src={ready ? (art ? studioThumbnail(art) : project.image) : undefined} /></picture>;
}

export function StudioPlate({ project, ready = true, eager, imageRef, light, art, requestFull = true, onSettled }: PlateProps) {
  const [failed, setFailed] = useState(false);
  const [missing, setMissing] = useState(false);
  const [decoded, setDecoded] = useState(false);
  const proof = ready && art ? studioThumbnail(art) : undefined;
  const load = ready && (requestFull || !art);
  const full = load && !failed && project.imageWebp ? art?.src ?? project.imageWebp : undefined;
  return (
    <>
      {(imageRef ? ready && requestFull && !decoded : art && missing) && <ProjectEngraving id={project.id} />}
      <picture data-printed={decoded || undefined} data-missing={missing || undefined}
        style={proof && imageRef ? { backgroundImage: 'url(' + proof + ')' } : undefined}>
        {full && <source srcSet={full} type="image/webp" />}
        <img
          ref={imageRef} src={load ? (proof ?? project.image) : undefined} alt=""
          width={art ? 1254 : project.imageWidth} height={art ? 1254 : project.imageHeight}
          style={!imageRef && !decoded && proof ? { backgroundImage: 'url(' + proof + ')' } : undefined}
          fetchPriority={imageRef && eager ? 'high' : eager ? 'auto' : 'low'}
          loading={eager || imageRef ? 'eager' : 'lazy'} decoding="async" draggable={false}
          onLoad={event => {
            const image = event.currentTarget;
            const source = image.currentSrc;
            const reveal = () => {
              if (!image.isConnected || image.currentSrc !== source || !image.naturalWidth) return;
              setMissing(false);
              setDecoded(true);
              onSettled?.(project.id);
            };
            // Keep the proof under the glass until this exact print can paint.
            if (imageRef && image.decode) void image.decode().then(reveal, reveal);
            else reveal();
          }}
          onError={() => {
            if (!load) return;
            if (!full) setMissing(true);
            setFailed(true);
            onSettled?.(project.id);
          }}
        />
      </picture>
      {light && !failed && project.imageWebp && <PlateLight id={project.id} />}
    </>
  );
}

export function ProjectTitle({ text }: { text: string }) {
  const space = text.lastIndexOf(' ');
  return space < 0 ? text : <>{text.slice(0, space)} <em>{text.slice(space + 1)}</em></>;
}

// Five stations on one graduated circle. Only the needle moves with the track.
export function PlateFrame({ count, needle }: { count: number; needle?: Ref<SVGGElement> }) {
  return (
    <svg className="work-frame" aria-hidden="true" viewBox="0 0 1000 1000" fill="none" stroke="currentColor">
      <defs>
        <linearGradient id="atlas-gold" x1="0" x2="1" y1="1" y2="0">
          <stop stopColor="#a26f40" /><stop offset=".24" stopColor="#fff1bc" />
          <stop offset=".56" stopColor="#936644" /><stop offset=".86" stopColor="#f9d6a4" />
          <stop offset="1" stopColor="#b78759" />
        </linearGradient>
        <g id="atlas-station">
          <path d="M436-20Q500-29 564-20M430-9Q500-18 570-9" strokeWidth="1.4" />
          <path d="M489-15l11-23 11 23-11 23Z" strokeWidth="1.8" />
          <path strokeWidth="2" d="M500-44v19m0 20V8" />
          <path d="M500-25l5 10-5 10-5-10Z" fill="currentColor" />
          <path d="M484-15h-26m58 0h26M479-26l.4 9m41-9-.4 9" />
          <path d="M345 9a515 515 0 0 1 310 0" strokeDasharray="1.4 6.5" strokeWidth="8" opacity=".55" />
        </g>
      </defs>
      <g stroke="url(#atlas-gold)">
        <path className="atlas-curve" d="M-180 831C-183 710 72 542 417 407C785 263 1112 222 1158 302C1207 389 950 577 557 717C195 846-172 945-180 831Z" />
        <circle cx="500" cy="500" r="525" pathLength="100" strokeDasharray="8 12" strokeDashoffset="1.33" strokeWidth="2" opacity=".72" />
        <circle cx="500" cy="500" r="515" opacity=".62" />
        <circle cx="500" cy="500" r="506" pathLength="100" strokeDasharray=".05 .95" strokeWidth="9" opacity=".65" />
        <circle cx="500" cy="500" r="496" strokeDasharray="2 9" strokeWidth="1.6" opacity=".5" />
      </g>
      <path className="atlas-margin" pathLength="1"
        d="M-192 838C-195 717 60 535 413 397C781 253 1127 211 1170 300C1221 406 956 586 561 727C192 860-186 966-192 838Z" />
      <circle cx="1158" cy="302" r="7" fill="currentColor" />
      <path d="M-180 814Q-179 830-168 831Q-179 832-180 848Q-181 832-192 831Q-181 830-180 814Z" fill="currentColor" />
      <g transform="rotate(60 500 500)">
        {Array.from({ length: count }, (_, i) =>
          <use key={i} href="#atlas-station" transform={'rotate(' + 360 * i / count + ' 500 500)'} opacity=".8" />)}
        <g className="atlas-needle" ref={needle}>
          <path d="M367 2.5a515 515 0 0 1 266 0" strokeWidth="2" stroke="url(#atlas-gold)" />
          <g className="atlas-light" transform="translate(500 -15)">
            <circle r="23" strokeDasharray="1.5 6.53" strokeWidth="4" opacity=".8" />
            <circle r="16" opacity=".72" fill="#120e20" />
            <path fill="currentColor" d="M0-31Q2-2 21 0Q2 2 0 31Q-2 2-21 0Q-2-2 0-31Z" />
          </g>
        </g>
      </g>
    </svg>
  );
}
