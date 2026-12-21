import { forwardRef, memo } from 'react';
import { ProjectEngraving } from './ProjectEngraving';
import type { StudioProject } from '../../types';

interface StudioItemProps {
  project: StudioProject;
  index: number;
  onToggleActive: (index: number) => void;
  onFocusItem: (index: number) => void;
  imageRef: (el: HTMLImageElement | null) => void;
}

export const StudioItem = memo(forwardRef<HTMLLIElement, StudioItemProps>(
  ({ project, index, onToggleActive, onFocusItem, imageRef }, ref) => (
    <li ref={ref} className="work">
      <button
        type="button"
        className="work-cover"
        data-cursor="view"
        aria-haspopup="dialog"
        aria-label={`View ${project.title}`}
        onClick={() => onToggleActive(index)}
        onFocus={(event) => {
          if (event.target.matches(':focus-visible')) onFocusItem(index);
        }}
      >
        <picture>
          {project.imageWebp && <source srcSet={project.imageWebp} type="image/webp" />}
          <img
            ref={imageRef}
            src={project.image}
            alt=""
            width={project.imageWidth ?? 960}
            height={project.imageHeight ?? 1280}
            loading={index < 2 ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
          />
        </picture>
        <span className="work-frame" aria-hidden="true"><span /></span>
        <ProjectEngraving id={project.id} />
        <span className="work-edition">
          <span>№ {String(index + 1).padStart(2, '0')}</span>
          {project.year && <span>{project.year}</span>}
        </span>
        <span className="work-caption">
          {project.readings && (
            <span className="work-ribbon">{String(project.readings.en.length).padStart(2, '0')} essays</span>
          )}
          <span className="work-title">{project.title}</span>
          <span className="work-label">{project.details.summary || project.category}</span>
        </span>
        <span className="work-inspect" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M4 20 20 4M6 4h14v14" />
          </svg>
        </span>
      </button>
    </li>
  )
));

StudioItem.displayName = 'StudioItem';
