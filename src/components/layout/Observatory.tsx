import { memo, useEffect, useRef, useState } from 'react';

// Positions are in the original painting's 1774 × 887 coordinate system.
// The highlights share its crop. No animation loop runs in JavaScript.
const windows = [[1086,472],[1236,442],[1259,442],[1407,390],[1472,510],[1360,587],[1618,605]];
const stars = [[394,135],[793,215],[875,95],[967,156],[1116,186],[1238,102],[1536,112],[1634,219]];
const reflections = [1095, 1150, 1251, 1360, 1405, 1475, 1620];

export const Observatory = memo(function Observatory() {
  const region = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = region.current!;
    const approach = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        approach.disconnect();
      }
    }, { rootMargin: '160px 0px' });
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const watch = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    document.addEventListener('visibilitychange', sync);
    approach.observe(el);
    watch.observe(el);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      watch.disconnect();
      approach.disconnect();
    };
  }, []);
  return (
    <div className="observatory" ref={region} data-active={visible} data-loaded={loaded} data-failed={failed} aria-hidden="true">
      {near && (
        <div className="shore">
          <img src="/assets/imgs/observatory.webp" width="1774" height="887" alt="" draggable={false}
            decoding="async" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
          <svg viewBox="0 0 1774 887" fill="none">
            <defs>
              <radialGradient id="dome-light">
                <stop stopColor="#ffedab" stopOpacity=".95" />
                <stop offset=".26" stopColor="#ffc45a" stopOpacity=".4" />
                <stop offset="1" stopColor="#ff8e17" stopOpacity="0" />
              </radialGradient>
              <path id="shore-star" d="M0-13Q1-1 9 0Q1 1 0 13Q-1 1-9 0Q-1-1 0-13" />
            </defs>
            <g fill="#fff1cf">
              {stars.map(([x,y], i) => (
                <g key={x} transform={`translate(${x} ${y}) scale(${i === 4 ? .95 : .24 + i % 4 * .1})`}>
                  <use href="#shore-star" className="shore-star" style={{ animationDelay: `${-i*1.7}s` }} />
                </g>
              ))}
            </g>
            <g className="observatory-light" fill="url(#dome-light)">
              <circle r="55" cx="1399" cy="267" />
              {windows.map(([x,y], i) => (
                <circle key={x} cx={x} cy={y} r={i === 3 ? 50 : 34} style={{ animationDelay: `${-i*1.3}s` }} />
              ))}
            </g>
            <g className="shore-glints" stroke="#ffdf96" strokeLinecap="round">
              {reflections.map((x,i) => (
                <g key={x} transform={`translate(${x} 682) scale(${i%2 ? .8 : 1})`}>
                  <path strokeWidth="2" strokeDasharray="3 5 6 12 2 4 11 9" style={{ animationDelay: `${-i*.83}s` }}
                    d="M-10 0h22m-22 6h19m-26 10h36m-37 4h31m-32 15h26m-39 12h32m-22 10h28m-39 15h51m-40 21h27m-55 7h37m-14 9h31m-38 18h52m-38 9h23m-57 7h48" />
                </g>
              ))}
            </g>
            <g className="shore-comet" stroke="#ffe7b8">
              <path pathLength="1" d="M730 318Q1003 38 1519 75" />
              <path pathLength="1" strokeWidth="4" d="M730 318Q1003 38 1519 75" />
            </g>
          </svg>
        </div>
      )}
    </div>
  );
});
