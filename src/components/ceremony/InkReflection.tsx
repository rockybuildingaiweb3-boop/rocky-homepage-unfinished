import { useLayoutEffect, useRef, useState } from 'react';
import { reflectionAt, type Point } from '../../features/opening/reflection';

export function InkReflection({ progress }: { progress: number }) {
  const canvas = useRef<SVGSVGElement>(null);
  const [arc, setArc] = useState<{ start: Point; end: Point } | null>(null);

  useLayoutEffect(() => {
    const svg = canvas.current;
    const stage = svg?.parentElement;
    const pen = stage?.querySelector<SVGPathElement>('#prelude-script > g:last-child > path:last-child');
    const drop = stage?.querySelector<HTMLElement>('.rose-dew');
    if (!svg || !pen || !drop) return;
    const measure = () => {
      const matrix = pen.getScreenCTM();
      if (!matrix) return;
      const nib = pen.getPointAtLength(pen.getTotalLength()).matrixTransform(matrix);
      const rect = drop.getBoundingClientRect();
      const origin = svg.getBoundingClientRect();
      setArc({
        start: { x: nib.x - origin.x, y: nib.y - origin.y },
        end: { x: rect.left + rect.width / 2 - origin.x, y: rect.top + rect.height / 2 - origin.y },
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  if (!arc) return <svg ref={canvas} className="ink-reflection" aria-hidden="true" />;

  const position = (time: number) => {
    const t = Math.max(0, time);
    return reflectionAt(arc.start, arc.end, t * t * (3 - 2 * t));
  };
  const head = position(progress);
  return (
    <svg ref={canvas} className="ink-reflection" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => {
        const tail = position(progress - i * .012);
        return <circle key={i} cx={tail.x} cy={tail.y} r={1.4 - i * .085}
          fill="#ffe1aa" opacity={(1 - i / 12) * Math.min(progress * 8, 1)} />;
      })}
      <circle cx={head.x} cy={head.y} r="11" fill="url(#prelude-nib)" />
    </svg>
  );
}
