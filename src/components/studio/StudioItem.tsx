import { forwardRef, memo, useRef, type PointerEvent } from 'react';
import { PlateFrame, ProjectTitle, StudioPlate } from './StudioPlate';
import { ProjectEngraving } from './ProjectEngraving';
import type { StudioProject } from '../../types';

interface StudioItemProps {
  project: StudioProject;
  index: number;
  featured: boolean;
  eager: boolean;
  trackLight: boolean;
  onToggleActive: (index: number) => void;
  onFocusItem: (index: number) => void;
  imageRef: (el: HTMLImageElement | null) => void;
}

// Measure once on entry. The painting and every engraving ignore pointer
// events, so offsets stay relative to the moving cover even during a slide.
function useCoverLight(enabled: boolean) {
  const origin = useRef<{ width: number; height: number; centerY: number } | null>(null);

  function clear({ currentTarget }: PointerEvent<HTMLButtonElement>) {
    origin.current = null;
    for (const name of ['--light-x', '--light-y', '--bearing']) {
      currentTarget.style.removeProperty(name);
    }
  }

  function illuminate(event: PointerEvent<HTMLButtonElement>) {
    if (event.buttons || event.pointerType === 'touch') return;
    const { currentTarget: cover, nativeEvent: { offsetX: x, offsetY: y } } = event;
    if (!origin.current) {
      const bounds = cover.getBoundingClientRect();
      const dial = cover.querySelector('.work-engraving')?.getBoundingClientRect() ?? bounds;
      origin.current = { width: bounds.width, height: bounds.height, centerY: dial.top - bounds.top + dial.height / 2 };
    }
    const { width, height, centerY } = origin.current;
    const angle = Math.atan2(y - centerY, x - width / 2);
    cover.style.setProperty('--light-x', `${(100 * x / width).toFixed(2)}%`);
    cover.style.setProperty('--light-y', `${(100 * y / height).toFixed(2)}%`);
    cover.style.setProperty('--bearing', `${angle.toFixed(3)}rad`);
  }

  return {
    onPointerEnter: enabled ? illuminate : undefined,
    onPointerMove: enabled ? illuminate : undefined,
    onPointerLeave: clear,
    onPointerDown: clear,
    onPointerCancel: clear,
  };
}

export const StudioItem = memo(forwardRef<HTMLLIElement, StudioItemProps>(
  ({ project, index, featured, eager, trackLight, onToggleActive, onFocusItem, imageRef }, ref) => (
    <li ref={ref} className="work" data-featured={featured} data-work={project.id}>
      <button
        type="button"
        className="work-cover"
        {...useCoverLight(trackLight)}
        data-cursor="view"
        aria-haspopup="dialog"
        aria-label={`View ${project.title}`}
        onClick={() => onToggleActive(index)}
        onFocus={(event) => {
          if (event.target.matches(':focus-visible')) onFocusItem(index);
        }}
      >
        <StudioPlate project={project} light eager={eager} imageRef={imageRef} />
        <span className="work-glass" aria-hidden="true" />
        <PlateFrame />
        <span className="work-caption">
          <span className="work-edition">
            <span>№ {String(index + 1).padStart(2, '0')}</span>
            <ProjectEngraving id={project.id} />
            <span>{project.year}</span>
          </span>
          <span className="work-title"><ProjectTitle text={project.title} /></span>
          <span className="work-label">{project.details.summary || project.category}</span>
          <span className="work-inspect" aria-hidden="true">
            {project.readings ? `Read ${project.readings.en.length} essays` : 'View project'}
            <svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor">
              <path d="M1 17 17 1M3 1h14v14" />
            </svg>
          </span>
        </span>
      </button>
    </li>
  )
));

StudioItem.displayName = 'StudioItem';
