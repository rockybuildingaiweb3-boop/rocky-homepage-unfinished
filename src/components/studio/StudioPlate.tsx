import { PlateLight } from './PlateLight';
import { useState, type Ref } from 'react';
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

// A single mount stays in place while the prints move behind the glass.
export function PlateFrame() {
  return <span className="work-frame" aria-hidden="true" />;
}
