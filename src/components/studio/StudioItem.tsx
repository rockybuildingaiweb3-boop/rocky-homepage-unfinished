import { forwardRef, memo, useRef, type PointerEvent } from 'react';
import { studioStories } from '../../data/studioStories';
import { StudioPlate } from './StudioPlate';
import type { StudioProject } from '../../types';

interface StudioItemProps {
  project: StudioProject;
  chinese: boolean;
  index: number;
  featured: boolean;
  ready: boolean;
  requestFull: boolean;
  onSettled: (id: string) => void;
  trackLight: boolean;
  onToggleActive: (index: number) => void;
  onFocusItem: (index: number) => void;
  imageRef: (el: HTMLImageElement | null) => void;
}

// Measure once on entry. The painting and glass ignore pointer
// events, so offsets stay relative to the moving cover even during a slide.
function useCoverLight(enabled: boolean) {
  const origin = useRef<{ width: number; height: number } | null>(null);

  function clear({ currentTarget }: PointerEvent<HTMLButtonElement>) {
    origin.current = null;
    for (const name of ['--light-x', '--light-y']) {
      currentTarget.style.removeProperty(name);
    }
  }

  function illuminate(event: PointerEvent<HTMLButtonElement>) {
    if (event.buttons || event.pointerType === 'touch') return;
    const { currentTarget: cover, nativeEvent: { offsetX: x, offsetY: y } } = event;
    if (!origin.current) {
      origin.current = { width: cover.offsetWidth, height: cover.offsetHeight };
    }
    const { width, height } = origin.current;
    cover.style.setProperty('--light-x', `${(100 * x / width).toFixed(2)}%`);
    cover.style.setProperty('--light-y', `${(100 * y / height).toFixed(2)}%`);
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
  ({ project, chinese, index, featured, requestFull, onSettled, ready, trackLight, onToggleActive, onFocusItem, imageRef }, ref) => (
    <li ref={ref} className="work" data-featured={featured} data-work={project.id}>
      <button
        type="button"
        className="work-cover"
        {...useCoverLight(trackLight)}
        aria-haspopup="dialog"
        aria-label={chinese ? `查看 ${project.title}` : `View ${project.title}`}
        aria-describedby={featured ? 'paper-description' : undefined}
        onClick={() => onToggleActive(index)}
        onFocus={(event) => {
          if (event.target.matches(':focus-visible')) onFocusItem(index);
        }}
      >
        <StudioPlate project={project} art={studioStories[project.id]?.object} eager={featured}
          ready={ready} requestFull={requestFull} onSettled={onSettled} imageRef={imageRef} />
        {featured && <span id="paper-description" className="sr-only">
          {studioStories[project.id]?.object[chinese ? 'altZh' : 'alt']}
        </span>}
        <span className="work-glass" aria-hidden="true" />
      </button>
    </li>
  )
));

StudioItem.displayName = 'StudioItem';
