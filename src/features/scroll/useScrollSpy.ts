import React, { useState, useEffect, useRef, RefObject } from 'react';
import {
  resolveActiveSection,
  sectionAtScroll,
  type SectionBounds,
} from './heroParallax';

export interface UseScrollSpyOptions {
  sectionIds: string[];
  scrollContainerRef?: RefObject<HTMLElement | null>;
  offsetRatio?: number;
}

export interface UseScrollSpyResult {
  activeSection: string;
  setActiveSection: React.Dispatch<React.SetStateAction<string>>;
}

/**
 * Measure sections on layout changes only. Intersection thresholds can miss the activation line.
 * Avoids storing per-frame scrollY in React state so scrolling never re-renders the whole page.
 */
export function useScrollSpy({
  sectionIds,
  scrollContainerRef,
  offsetRatio = 0.25,
}: UseScrollSpyOptions): UseScrollSpyResult {
  const [activeSection, setActiveSection] = useState<string>(sectionIds[0] || 'home');
  const activeSectionRef = useRef<string>(activeSection);
  activeSectionRef.current = activeSection;

  const sectionIdsKey = sectionIds.join('|');

  useEffect(() => {
    if (typeof window === 'undefined' || sectionIds.length === 0) return;

    const container = scrollContainerRef?.current;
    const target = container ?? window;
    const elements = sectionIds.map(id => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    if (!elements.length) return;

    const offset = () => container?.scrollTop ?? window.scrollY;
    let bounds: SectionBounds[] = [];
    let frame: number | null = null;

    function update() {
      frame = null;
      const scrollY = offset();
      const viewportHeight = container?.clientHeight ?? window.innerHeight;
      const next = resolveActiveSection({
        sectionIds,
        snapshots: bounds.map(section => sectionAtScroll(section, scrollY, viewportHeight)),
        scrollY, viewportHeight, offsetRatio,
        documentHeight: (container ?? document.documentElement).scrollHeight,
      });
      if (next !== activeSectionRef.current) {
        activeSectionRef.current = next;
        setActiveSection(next);
      }
    }

    function schedule() {
      if (frame === null) frame = requestAnimationFrame(update);
    }

    function measure() {
      const origin = container ? container.getBoundingClientRect().top + container.clientTop : 0;
      const delta = offset() - origin;
      bounds = elements.map(element => {
        const rect = element.getBoundingClientRect();
        return { id: element.id, top: rect.top + delta, bottom: rect.bottom + delta };
      });
      schedule();
    }

    // Also fires when the opening reveals the page, web fonts settle or a reader changes language.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    elements.forEach(element => observer?.observe(element));
    if (container) observer?.observe(container);
    target.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('pageshow', measure);
    measure();

    return () => {
      observer?.disconnect();
      target.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      window.removeEventListener('pageshow', measure);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [sectionIdsKey, scrollContainerRef, offsetRatio]);

  return { activeSection, setActiveSection };
}
