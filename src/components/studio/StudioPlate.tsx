import { studioStories, studioThumbnail, type PaperObject } from '../../data/studioStories';
import { PlateLight } from './PlateLight';
import { useState, type Ref } from 'react';
import type { StudioProject } from '../../types';

interface PlateProps {
  project: StudioProject;
  imageRef?: Ref<HTMLImageElement>;
  ready?: boolean;
  eager?: boolean;
  light?: boolean;
  art?: PaperObject;
}

// The rail, directory and slow-network proof use the very same crop.
export function StudioProof({ project, ready = true }: PlateProps) {
  const art = studioStories[project.id]?.object;
  return <picture><img alt="" width="224" height="224" draggable={false}
    src={ready ? (art ? studioThumbnail(art) : project.image) : undefined} /></picture>;
}

export function StudioPlate({ project, ready = true, eager, imageRef, light, art }: PlateProps) {
  const [failed, setFailed] = useState(false);
  const [decoded, setDecoded] = useState(false);
  const proof = ready && art ? studioThumbnail(art) : undefined;
  return (
    <>
      <picture>
        {ready && !failed && project.imageWebp && <source srcSet={art?.src ?? project.imageWebp} type="image/webp" />}
        <img
          ref={imageRef} src={ready ? (proof ?? project.image) : undefined} alt=""
          width={art ? 1254 : project.imageWidth} height={art ? 1254 : project.imageHeight}
          style={!decoded && proof ? { backgroundImage: 'url(' + proof + ')' } : undefined}
          fetchPriority={eager ? 'auto' : 'low'}
          loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false}
          onLoad={() => setDecoded(true)} onError={() => setFailed(true)}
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
export function PlateFrame({ count }: { count: number }) {
  return (
    <svg className="work-frame" aria-hidden="true" viewBox="0 0 1000 1000" fill="none" stroke="currentColor">
      <defs>
        <linearGradient id="atlas-gold" x1="0" x2="1" y1="1" y2="0">
          <stop stopColor="#a26f40" /><stop offset=".24" stopColor="#fff1bc" />
          <stop offset=".56" stopColor="#936644" /><stop offset=".86" stopColor="#f9d6a4" />
          <stop offset="1" stopColor="#b78759" />
        </linearGradient>
        <g id="atlas-station">
          <path strokeWidth="2" d="M500-44v19m0 20V8" />
          <path d="M500-25l5 10-5 10-5-10Z" fill="currentColor" />
          <path d="M484-15h-26m58 0h26M479-26l.4 9m41-9-.4 9" />
          <path d="M345 9a515 515 0 0 1 310 0" strokeDasharray="1.4 6.5" strokeWidth="8" opacity=".55" />
        </g>
      </defs>
      <g stroke="url(#atlas-gold)">
        <path className="atlas-curve" d="M-180 831C-183 710 72 542 417 407C785 263 1112 222 1158 302C1207 389 950 577 557 717C195 846-172 945-180 831Z" />
        <circle cx="500" cy="500" r="515" opacity=".48" />
        <circle cx="500" cy="500" r="496" strokeDasharray="2 9" strokeWidth="1.6" opacity=".5" />
      </g>
      <path className="atlas-margin" pathLength="1"
        d="M-192 838C-195 717 60 535 413 397C781 253 1127 211 1170 300C1221 406 956 586 561 727C192 860-186 966-192 838Z" />
      <circle cx="1158" cy="302" r="7" fill="currentColor" />
      <path d="M-180 814Q-179 830-168 831Q-179 832-180 848Q-181 832-192 831Q-181 830-180 814Z" fill="currentColor" />
      <g transform="rotate(60 500 500)">
        {Array.from({ length: count }, (_, i) =>
          <use key={i} href="#atlas-station" transform={'rotate(' + 360 * i / count + ' 500 500)'} opacity=".8" />)}
        <g className="atlas-needle">
          <path d="M367 2.5a515 515 0 0 1 266 0" strokeWidth="2" stroke="url(#atlas-gold)" />
          <g className="atlas-light" transform="translate(500 -15)">
            <circle r="16" opacity=".62" />
            <path fill="currentColor" d="M0-31Q2-2 21 0Q2 2 0 31Q-2 2-21 0Q-2-2 0-31Z" />
          </g>
        </g>
      </g>
    </svg>
  );
}
