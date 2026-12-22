import { memo } from 'react';

export const CeremonyIdentity = memo(function CeremonyIdentity() {
  return (
    <>
      <div className="opening-dedication" aria-hidden="true">
        <svg viewBox="-90 -12 180 24" fill="currentColor">
          <path d="M-90 0L-14-.5V.5ZM90 0L14-.5V.5Z" />
          <path d="M0-12Q.6-.9 8 0Q.6.9 0 12Q-.6.9-8 0Q-.6-.9 0-12Z" />
          <circle r="5" stroke="currentColor" fill="none" strokeWidth=".5" />
          <circle cx="-17" r="1.5"/><circle cx="17" r="1.5"/>
        </svg>
        B 612
      </div>
      <p className="opening-identity">
        <span className="sr-only">Rocky Babcock, creative technologist and frontend developer. </span>
        One rose among a million stars.
      </p>
    </>
  );
});
