import { memo } from 'react';

export const CeremonyIdentity = memo(function CeremonyIdentity() {
  return (
    <p className="opening-identity">
      <span className="sr-only">Rocky Babcock, creative technologist and frontend developer. </span>
      One rose among a million stars.
    </p>
  );
});
