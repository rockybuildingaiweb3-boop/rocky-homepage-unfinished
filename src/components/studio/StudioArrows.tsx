interface StudioArrowsProps {
  previous: () => void;
  next: () => void;
  atStart: boolean;
  atEnd: boolean;
  subject: 'project' | 'group';
}

export function StudioArrows({ previous, next, atStart, atEnd, subject }: StudioArrowsProps) {
  return (
    <div className="studio-arrows">
      {(['Previous', 'Next'] as const).map((label) => {
        const back = label === 'Previous';
        const blocked = back ? atStart : atEnd;
        return (
          <button key={label} type="button" aria-label={`${label} ${subject}`}
            aria-disabled={blocked} onClick={blocked ? undefined : back ? previous : next}>
            <svg width="30" height="16" viewBox="0 0 30 16" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="M1 8h27M21 1l7 7-7 7" transform={back ? 'rotate(180 15 8)' : undefined} />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
