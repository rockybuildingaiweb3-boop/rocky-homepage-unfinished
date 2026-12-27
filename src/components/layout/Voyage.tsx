import { memo, useEffect, useRef, useState } from 'react';
import { FooterSignature } from './FooterSignature';

// All coordinates belong to the 2022 × 778 plate. Each side of the lake
// carries one five-star asterism, one point for each link in that margin.
const banks = [
  [[758,142],[711,202],[649,164],[621,244],[711,283]],
  [[1263,154],[1319,202],[1361,149],[1401,226],[1323,266]],
];
const glints = [
  [552,560,127],[1270,555,174],[807,593,168],[1035,609,176],
  [947,636,129],[815,662,131],[1024,683,101],[925,718,122],
];

function NightChart({ index }: { index: number }) {
  return (
    <svg className="voyage-chart" viewBox="0 0 2022 778" fill="none" aria-hidden="true">
      <defs>
        <path id="voyage-star" d="M0-19Q1-1 13 0Q1 1 0 19Q-1 1-13 0Q-1-1 0-19Z" />
        <radialGradient id="voyage-light">
          <stop stopColor="#ffdc92" stopOpacity=".42" />
          <stop offset="1" stopColor="#e69531" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className="voyage-lamp" cx="954" cy="455" rx="168" ry="139" fill="url(#voyage-light)" />
      {banks.map((points, side) => (
        <g key={side}>
          <polyline points={points.join(' ')} stroke="currentColor" opacity=".31" strokeWidth="1.4" />
          {points.map(([x,y], i) => {
            const chosen = index === side * 5 + i;
            return (
              <g key={x} transform={`translate(${x} ${y})`} className="voyage-point" data-lit={chosen}>
                <circle r={i === 2 ? 5 : 3} fill="#fff3d4" />
                <use href="#voyage-star" fill="currentColor" transform={i === 2 ? 'scale(.95)' : 'scale(.55)'} />
                {chosen && <>
                  <path d={`M0 0 Q${(side ? 1420 : 600)-x} ${333-y} ${(side ? 1372 : 637)-x} ${386-y}`}
                    className="voyage-streak" stroke="currentColor" strokeWidth="1.8" pathLength="1" />
                  <circle r="24" stroke="currentColor" strokeWidth="1.2" />
                  <circle r="32" stroke="currentColor" strokeWidth="3" strokeDasharray="1 7" />
                </>}
              </g>
            );
          })}
        </g>
      ))}
      <g className="voyage-wake" stroke="#ffe9b0" strokeWidth="2.1" strokeLinecap="round">
        {glints.map(([x,y,w],i) => (
          <path key={y} d={`M${x} ${y}l${w} -1`} style={{ animationDelay: `${i * -.71}s` }} />
        ))}
      </g>
    </svg>
  );
}

export const Voyage = memo(function Voyage({ index, chinese }: { index: number; chinese: boolean }) {
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const node = frame.current!;
    let visible = false;
    const sync = () => setActive(visible && !document.hidden);
    const prepare = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      prepare.disconnect();
    }, { rootMargin: '560px 0px' });
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    prepare.observe(node);
    watch.observe(node);
    document.addEventListener('visibilitychange', sync);
    return () => {
      prepare.disconnect();
      watch.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <div className="voyage" ref={frame} data-active={active} data-failed={failed}>
      <div className="voyage-print">
        {near && !failed && <img src="/assets/imgs/last-voyage.webp" alt="" width="2022" height="778"
          decoding="async" draggable={false} onError={() => setFailed(true)} />}
        <NightChart index={index} />
      </div>
      <FooterSignature />
      <p>{chinese ? '万千星辰，一朵玫瑰。' : 'One rose among a million stars.'}</p>
    </div>
  );
});
