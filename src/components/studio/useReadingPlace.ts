import { flushSync } from 'react-dom';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { rememberPlace, restorePlace, type ReadingLayout, type ReadingPlace } from '../../features/scroll/readingPlace';

// offsetTop ignores the reveal animation. The scroller and the article
// share the spread as a containing block on desktop and on touch screens.
function pageTop(node: HTMLElement) {
  let top = 0;
  for (let el: HTMLElement | null = node; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
  return top;
}

function measure(scroll: HTMLElement): ReadingLayout {
  const origin = pageTop(scroll);
  const stops = Array.from(scroll.querySelectorAll<HTMLElement>('[data-passage]'), el => ({
    section: el.dataset.passage!,
    top: Math.max(0, pageTop(el) - origin - 16),
  }));
  return { stops, end: Math.max(0, scroll.scrollHeight - scroll.clientHeight) };
}

export function useReadingPlace(
  content: RefObject<HTMLDivElement | null>, project: string, locale: string,
  positions: Map<string, ReadingPlace>, bookmark?: { scrollTop: number },
) {
  const layout = useRef<ReadingLayout>({ end: 0, stops: [] });
  const [current, setCurrent] = useState('cover');
  const previous = useRef({ project: '', bookmark: undefined as typeof bookmark });

  // Several stops can land on the final pixel, especially on a tall screen.
  // A programmatic scroll event must not replace the requested stop with "end".
  const placedAt = useRef<number | null>(null);

  function paint(place: ReadingPlace, el: HTMLElement) {
    const progress = layout.current.end ? Math.max(0, Math.min(1, el.scrollTop / layout.current.end)) : 0;
    // Only the toolbar's hairline needs to inherit a change on every scroll.
    const bar = el.previousElementSibling;
    if (bar instanceof HTMLElement) bar.style.setProperty('--read', String(progress));
    setCurrent(place.section === 'end' ? 'credits' : place.section);
  }

  function record() {
    const el = content.current!;
    if (placedAt.current === el.scrollTop || el.scrollHeight - el.clientHeight !== layout.current.end) return;
    placedAt.current = null;
    const place = rememberPlace(layout.current, el.scrollTop);
    if (layout.current.end > 0) positions.set(project, place);
    paint(place, el);
  }

  function placeAt(el: HTMLElement, place: ReadingPlace) {
    el.scrollTop = restorePlace(layout.current, place);
    placedAt.current = el.scrollTop;
    positions.set(project, place);
    paint(place, el);
  }

  // A change of measure adds lines below the heading. The usual fractional
  // bookmark would move the reader even if the first line hasn't moved.
  function holdLine(update: () => void) {
    const el = content.current!;
    const y = el.scrollTop;
    flushSync(update);
    layout.current = measure(el);
    el.scrollTop = y;
    placedAt.current = el.scrollTop;
    const place = rememberPlace(layout.current, el.scrollTop);
    positions.set(project, place);
    paint(place, el);
  }

  useLayoutEffect(() => {
    const el = content.current!;
    function reflow() {
      layout.current = measure(el);
      const returning = previous.current.project !== project || previous.current.bookmark !== bookmark;
      previous.current = { project, bookmark };
      const place = returning && bookmark ? rememberPlace(layout.current, bookmark.scrollTop)
        : positions.get(project) ?? rememberPlace(layout.current, 0);
      placeAt(el, place);
    }
    reflow();
    const observer = new ResizeObserver(reflow);
    observer.observe(el);
    observer.observe(el.firstElementChild!);
    return () => observer.disconnect();
  }, [content, project, locale, positions, bookmark]);

  function jump(section: string) {
    const el = content.current!;
    const target = el.querySelector<HTMLElement>(`[data-passage="${section}"]`);
    const stop = layout.current.stops.find(s => s.section === section);
    placeAt(el, { section, fraction: 0, total: rememberPlace(layout.current, stop?.top ?? 0).total });
    target?.focus({ preventScroll: true });
  }
  return { record, current, jump, holdLine };
}
