import { memo, useState } from 'react';

// Mohadeseh Az, “A single red rose covered in water droplets”.
// https://unsplash.com/photos/o919sDqltcs • Unsplash License
export const CeremonyFlower = memo(function CeremonyFlower() {
  const [fallback, setFallback] = useState(false);
  return (
    <div className="opening-rose" aria-hidden="true">
      <img className={fallback ? 'rose-fallback' : 'rose-bloom'}
        src={fallback ? '/assets/imgs/loader-flower.png' : '/assets/imgs/b612-rose.webp'}
        onError={fallback ? undefined : () => setFallback(true)}
        fetchPriority="high" draggable={false} alt="" />
      {!fallback && <span className="rose-dew" />}
    </div>
  );
});
