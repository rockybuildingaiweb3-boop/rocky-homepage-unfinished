import { memo } from 'react';

export const CeremonyIdentity = memo(function CeremonyIdentity({ zh }: { zh: boolean }) {
  return (
    <>
      <div className="opening-dedication" aria-hidden="true">
        <svg viewBox="-105 -10 210 20" fill="currentColor">
          <defs>
            <g id="prelude-rule">
              <path d="M40 0l7-1 55 1-55 1Z" />
              <path d="M36-7Q36-1 41 0Q36 1 36 7Q36 1 31 0Q36-1 36-7Z" />
              <circle cx="104" r=".85" />
            </g>
          </defs>
          <use href="#prelude-rule" />
          <use href="#prelude-rule" transform="scale(-1 1)" />
        </svg>
        B 612
      </div>
      <p className="opening-identity">
        <span className="sr-only">{zh ? 'Rocky Babcock，创意技术与前端开发。' : 'Rocky Babcock, creative technologist and frontend developer. '}</span>
        {zh ? (
          <><span className="prelude-lead">万千星辰，</span><em>一朵玫瑰。</em></>
        ) : (
          <><span className="prelude-lead">One <i>rose</i></span>{' '}<em>among a million stars.</em></>
        )}
      </p>
    </>
  );
});
