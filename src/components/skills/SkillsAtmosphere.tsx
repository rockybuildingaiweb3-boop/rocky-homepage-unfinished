import React, { useEffect, useRef, memo, useState } from 'react';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities';
import { CelestialDial } from '../ceremony/CelestialDial';

interface SkillsAtmosphereProps {
  activeBrandColor?: string;
  isHovered?: boolean;
  interactionLevel?: 1 | 2 | 3;
  paused?: boolean;
  onActive?: (active: boolean) => void;
}

/** Keep the starfield's section-sized mask stable. Align the optics to the orbit below the heading. */
export const SkillsAtmosphere: React.FC<SkillsAtmosphereProps> = memo(({
  activeBrandColor = '#7042F8',
  isHovered = false,
  interactionLevel = 1,
  paused = false,
  onActive,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const { hasCoarsePointer, prefersReducedMotion } = useDeviceCapabilities();
  const [filmFailed, setFilmFailed] = useState(false);
  const still = prefersReducedMotion || filmFailed;
  const animate = active && !paused && !still;

  useEffect(() => {
    let visible = false;
    const sync = () => {
      const playing = visible && !document.hidden;
      setActive(playing);
      onActive?.(playing);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(containerRef.current!);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [onActive]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !animate) return;
    video.play().catch(error => {
      if (error.name !== 'AbortError') setFilmFailed(true);
    });
    return () => video.pause();
  }, [animate]);

  useEffect(() => {
    if (!animate || hasCoarsePointer) return;
    const container = containerRef.current!;
    let frame = 0;
    const move = (e: MouseEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = container.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        container.style.setProperty('--dx', `${((e.clientX - rect.left) / rect.width - .5) * 10}px`);
        container.style.setProperty('--dy', `${((e.clientY - rect.top) / rect.height - .5) * 7}px`);
      });
    };
    window.addEventListener('mousemove', move, { passive: true });
    return () => {
      window.removeEventListener('mousemove', move);
      cancelAnimationFrame(frame);
      container.style.removeProperty('--dx');
      container.style.removeProperty('--dy');
    };
  }, [animate, hasCoarsePointer]);

  return (
    <div ref={containerRef} data-skills-atmosphere="true" aria-hidden="true"
      className="absolute inset-0 pointer-events-none -z-10 overflow-hidden select-none">
      <div className="orbit-sky" data-level={interactionLevel} data-hovered={isHovered}
        style={{ '--resonance': activeBrandColor } as React.CSSProperties}>
        <div className="orbit-nebula" />
        <div className="orbit-resonance" />
        {still ? (
          <img className="orbit-film" src="/videos/skills-still.webp" alt="" loading="lazy" />
        ) : (
          <video ref={videoRef} className="orbit-film" preload="metadata" playsInline loop muted
            src="/videos/skills-bg.webm" onError={() => setFilmFailed(true)} />
        )}
        <img className="atlas-globe" src="/assets/imgs/atlas-globe.webp" alt="" loading="lazy"
          width="800" height="800" decoding="async" />
        <div className="orbit-instrument"><CelestialDial /></div>
      </div>
    </div>
  );
});

SkillsAtmosphere.displayName = 'SkillsAtmosphere';
export default SkillsAtmosphere;
