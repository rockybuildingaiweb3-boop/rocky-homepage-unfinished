import { memo } from 'react';

export const CeremonyIdentity = memo(function CeremonyIdentity({ zh }: { zh: boolean }) {
  return (
    <>
      <div className="opening-dedication" aria-hidden="true">
        <svg viewBox="-105 -15 210 30" fill="currentColor">
          <defs>
            <g id="prelude-sprig">
              <path d="M14 0Q42 0 58-3T101 1Q78-5 58-2T14 0Z" />
              <path d="M56-2Q67-14 78-12Q70-5 56-2ZM41 0Q52 7 68 5Q59 0 41 0Z"
                fill="none" stroke="currentColor" strokeWidth=".7" />
              <path d="M56-2L75-11L62-4ZM41 0L65 5L50 1ZM79-3Q85-9 93-8Q88-4 79-3Z" />
              <circle cx="17" r="1.4"/><circle cx="100" cy="1" r="1"/>
            </g>
          </defs>
          <use href="#prelude-sprig" />
          <use href="#prelude-sprig" transform="scale(-1 1)" />
          <path d="M0-14Q.6-.9 8 0Q.6.9 0 14Q-.6.9-8 0Q-.6-.9 0-14Z" />
          <circle r="5.5" stroke="currentColor" fill="none" strokeWidth=".5" />
        </svg>
        B 612
      </div>
      <p className="opening-identity">
        <span className="sr-only">{zh ? 'Rocky Babcock，创意技术与前端开发。' : 'Rocky Babcock, creative technologist and frontend developer. '}</span>
        {zh ? '万千星辰，一朵玫瑰。' : 'One rose among a million stars.'}
      </p>
    </>
  );
});
