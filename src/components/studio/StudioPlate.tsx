import { useState, type Ref } from 'react';
import type { StudioProject } from '../../types';

interface PlateProps {
  project: StudioProject;
  imageRef?: Ref<HTMLImageElement>;
  eager?: boolean;
}

// Keep the existing JPGs available if a painting can't load.
export function StudioPlate({ project, eager, imageRef }: PlateProps) {
  const [failed, setFailed] = useState(false);
  return (
    <picture>
      {!failed && project.imageWebp && <source srcSet={project.imageWebp} type="image/webp" />}
      <img
        ref={imageRef} src={project.image} alt="" width={project.imageWidth} height={project.imageHeight}
        loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false}
        onError={() => setFailed(true)}
      />
    </picture>
  );
}

export function ProjectTitle({ text }: { text: string }) {
  const space = text.lastIndexOf(' ');
  return space < 0 ? text : <>{text.slice(0, space)} <em>{text.slice(space + 1)}</em></>;
}

// The spring line of the arch is 42% down the plate, also used by the shader.
export function PlateFrame() {
  return (
    <span className="work-frame" aria-hidden="true">
      <svg className="work-arch" viewBox="0 0 400 200" preserveAspectRatio="none" fill="none" stroke="currentColor">
        <path d="M0 200A200 200 0 0 1 400 200" />
        <path d="M-5 200A205 205 0 0 1 405 200" strokeWidth="4" strokeDasharray=".2 .8" pathLength="168" />
        <path d="M-9 200A209 209 0 0 1 409 200" strokeWidth=".8" />
        <path d="M5 200A195 195 0 0 1 395 200" strokeWidth="1.25" />
        <path d="M-12 200H8M392 200H412M-5 194L1 200L-5 206L-11 200ZM405 194L411 200L405 206L399 200Z" />
        <path d="M200-25Q201-8 213-7Q201-6 200 11Q199-6 187-7Q199-8 200-25Z" fill="currentColor" />
        <circle cx="200" cy="-7" r="2.6" fill="#452623" />
      </svg>
      <span />
    </span>
  );
}
