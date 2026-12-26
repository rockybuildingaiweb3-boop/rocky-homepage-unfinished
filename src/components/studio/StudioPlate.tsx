import { PlateLight } from './PlateLight';
import { useId, useState, type Ref } from 'react';
import type { StudioProject } from '../../types';

interface PlateProps {
  project: StudioProject;
  imageRef?: Ref<HTMLImageElement>;
  eager?: boolean;
  light?: boolean;
}

// Keep the existing JPGs available if a painting can't load.
export function StudioPlate({ project, eager, imageRef, light }: PlateProps) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <picture>
        {!failed && project.imageWebp && <source srcSet={project.imageWebp} type="image/webp" />}
        <img
          ref={imageRef} src={project.image} alt="" width={project.imageWidth} height={project.imageHeight}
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

// The spring line of the arch is 42% down the plate, also used by the shader.
export function PlateFrame() {
  const gilt = useId();
  return (
    <span className="work-frame" aria-hidden="true">
      <svg className="work-arch" viewBox="0 0 400 200" preserveAspectRatio="none" fill="none" stroke="currentColor">
        <defs>
          <linearGradient id={gilt} x2="100%" y2="24%">
            <stop stopColor="#7b512e" />
            <stop offset=".12" stopColor="#ffe8ac" />
            <stop offset=".35" stopColor="#986737" />
            <stop offset=".50" stopColor="#fff3cd" />
            <stop offset=".68" stopColor="currentColor" />
            <stop offset=".87" stopColor="#936634" />
            <stop offset="1" stopColor="#f7da9f" />
          </linearGradient>
        </defs>
        <path d="M-4 200A204 204 0 0 1 404 200" stroke={`url(#${gilt})`} strokeWidth="9" />
        <path d="M-5 200A205 205 0 0 1 405 200" stroke="#291921" strokeWidth="6" />
        <path d="M0 200A200 200 0 0 1 400 200" />
        <path d="M-5 200A205 205 0 0 1 405 200" strokeWidth="4" strokeDasharray=".2 .8" pathLength="168" />
        <path d="M-9 200A209 209 0 0 1 409 200" strokeWidth=".8" />
        <path d="M5 200A195 195 0 0 1 395 200" strokeWidth="1.25" />
        <path d="M-12 200H8M392 200H412M-5 194L1 200L-5 206L-11 200ZM405 194L411 200L405 206L399 200Z" />
        <path d="M200-27Q202-9 215-7Q202-5 200 12Q198-5 185-7Q198-9 200-27Z" fill="currentColor" />
        <circle cx="200" cy="-7" r="2.6" fill="#452623" />
      </svg>
      <span />
    </span>
  );
}
