// Locations live only for the current visit. A translation can change both
// the distance to a paragraph and its length, or put two sections side by side.
export interface ReadingPlace {
  section: string;
  fraction: number;
  total: number;
}
export interface ReadingLayout {
  end: number;
  stops: { section: string; top: number }[];
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));

function span(layout: ReadingLayout, top: number) {
  const next = layout.stops.find(stop => stop.top > top);
  return Math.max(1, Math.min(next?.top ?? layout.end, layout.end) - top);
}

export function rememberPlace(layout: ReadingLayout, y: number): ReadingPlace {
  const total = layout.end > 0 ? clamp(y / layout.end) : 0;
  if (total === 1) return { section: 'end', fraction: 1, total };
  let current = { section: 'cover', top: 0 };
  for (const stop of layout.stops) {
    if (stop.top > y) break;
    if (stop.top > current.top) current = stop;
  }
  return { section: current.section, fraction: clamp((y - current.top) / span(layout, current.top)), total };
}

export function restorePlace(layout: ReadingLayout, place?: ReadingPlace) {
  if (!place || !layout.end) return 0;
  const top = place.section === 'cover' ? 0 : layout.stops.find(stop => stop.section === place.section)?.top;
  if (top == null) return place.total * layout.end;
  return Math.min(layout.end, top + span(layout, top) * place.fraction);
}
