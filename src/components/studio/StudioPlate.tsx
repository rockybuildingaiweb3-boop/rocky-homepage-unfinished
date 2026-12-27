import { PlateLight } from './PlateLight';
import { useState, type Ref } from 'react';
import type { StudioProject } from '../../types';

interface PlateProps {
  project: StudioProject;
  imageRef?: Ref<HTMLImageElement>;
  ready?: boolean;
  eager?: boolean;
  light?: boolean;
  objectSrc?: string;
}

// Keep the existing JPGs available if a painting can't load.
export function StudioPlate({ project, ready = true, eager, imageRef, light, objectSrc }: PlateProps) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <picture>
        {ready && !failed && project.imageWebp && <source srcSet={objectSrc ?? project.imageWebp} type="image/webp" />}
        <img
          ref={imageRef} src={ready ? project.image : undefined} alt="" width={objectSrc ? 1254 : project.imageWidth} height={objectSrc ? 1254 : project.imageHeight}
          fetchPriority={eager ? 'auto' : 'low'}
          loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false}
          onError={() => setFailed(true)}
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

// A fine survey line sits behind the paper objects. The long stroke and
// three sight marks share the same coordinate system as the sculpture.
export function PlateFrame() {
  return (
    <svg className="work-frame" aria-hidden="true" viewBox="0 0 1000 1000" fill="none" stroke="currentColor">
      <path className="atlas-curve" pathLength="1"
        d="M-180 831C-183 710 72 542 417 407C785 263 1112 222 1158 302C1207 389 950 577 557 717C195 846-172 945-180 831Z" />
      <path className="atlas-margin" pathLength="1"
        d="M-192 838C-195 717 60 535 413 397C781 253 1127 211 1170 300C1221 406 956 586 561 727C192 860-186 966-192 838Z" />
      {[[1158,302,7],[-180,831,7],[417,407,4],[557,717,4]].map(([x,y,r]) =>
        <circle key={x} cx={x} cy={y} r={r} fill="currentColor" />)}
      <g className="atlas-light" fill="currentColor">
        <path d="M0-17Q1-1 12 0Q1 1 0 17Q-1 1-12 0Q-1-1 0-17Z" />
      </g>
    </svg>
  );
}
