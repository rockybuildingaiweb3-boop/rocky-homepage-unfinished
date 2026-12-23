import React, { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { RxGithubLogo } from 'react-icons/rx';
import './navigation.css';
import { BLOG_URL } from '../../data/site/blog';
import { CONTACT_EMAIL } from '../../data/site/siteData';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities';
import { MusicControl, musicAction } from './MusicControl';
import { useBackgroundMusic } from '../../features/audio';
import {
  computeNavbarBackdropState,
  computePageScrollProgress,
  computeSlidingIndicatorMetrics,
  resolveNavbarSectionTheme,
  shouldShowStudioActiveDot,
  type SlidingIndicatorTransform,
} from './navbarLogic';

interface NavbarProps {
  onNavigate: (targetId: string) => void;
  activeSection?: string;
  visible?: boolean;
  moonlit?: boolean;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'studio', label: 'Studio' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
] as const;

const REPOSITORY = 'https://github.com/rockybuildingaiweb3-boop/rocky-homepage-unfinished';

function OutwardArrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor">
      <path d="M2 14L14 2M3 2H14V13" />
    </svg>
  );
}

type NavItemId = (typeof NAV_ITEMS)[number]['id'];

export const Navbar: React.FC<NavbarProps> = memo(({ onNavigate, activeSection = 'home', visible = true, moonlit = false }) => {
  const [mobileMenuActive, setMobileMenuActive] = useState(false);
  const [hoveredNavId, setHoveredNavId] = useState<NavItemId | null>(null);
  const [logoSweepCount, setLogoSweepCount] = useState(0);
  const [isLogoConverging, setIsLogoConverging] = useState(false);

  const [activeIndicator, setActiveIndicator] = useState<SlidingIndicatorTransform>({ x: 0, width: 0 });
  const [hoverIndicator, setHoverIndicator] = useState<SlidingIndicatorTransform>({ x: 0, width: 0 });

  const { isMobile, prefersReducedMotion } = useDeviceCapabilities();
  const music = useBackgroundMusic();

  const [backdropState, setBackdropState] = useState(() =>
    computeNavbarBackdropState({
      activeSection,
      scrollY: typeof window !== 'undefined' ? window.scrollY : 0,
      viewportHeight: typeof window !== 'undefined' ? window.innerHeight : 900,
    })
  );

  // Refs for accessible menu & focus management
  const mobileDrawerRef = useRef<HTMLDialogElement>(null);
  const firstMobileNavRef = useRef<HTMLButtonElement>(null);
  const logoConvergeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Refs for scroll progress along the lower edge (zero React per-frame state)
  const progressContainerRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const progressCometRef = useRef<HTMLDivElement>(null);

  // Refs for measuring nav buttons cleanly
  const navClusterRef = useRef<HTMLDivElement>(null);
  const navButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // A direct jump to the night chapters changes the ink before the next scroll event.
  const useLightInk =
    !moonlit && activeSection === 'home' && backdropState.isLightHeroBackdrop && !mobileMenuActive;
  const isScrolled = backdropState.isScrolled || activeSection !== 'home';
  const sectionTheme = resolveNavbarSectionTheme(activeSection, useLightInk);
  const normalizedActiveNavId = sectionTheme.id;

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (logoConvergeTimerRef.current) clearTimeout(logoConvergeTimerRef.current);
    };
  }, []);

  // Sync backdrop state cleanly on threshold transitions
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId: number | null = null;

    const updateBackdrop = () => {
      const next = computeNavbarBackdropState({
        activeSection,
        scrollY: window.scrollY || document.documentElement.scrollTop || 0,
        viewportHeight: window.innerHeight || 900,
      });
      setBackdropState((prev) =>
        prev.isLightHeroBackdrop === next.isLightHeroBackdrop &&
        prev.isScrolled === next.isScrolled
          ? prev
          : next
      );
    };

    const scheduleCheck = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        updateBackdrop();
      });
    };

    updateBackdrop();
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [activeSection]);

  // Smooth inertia-driven 1.5px top progress filament synced cleanly across the page
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId: number | null = null;
    let targetProgress = computePageScrollProgress({
      scrollY: window.scrollY || document.documentElement.scrollTop || 0,
      scrollHeight: document.documentElement.scrollHeight,
      viewportHeight: window.innerHeight || 900,
    });
    let currentProgress = targetProgress;

    const paintProgress = (p: number) => {
      const clamped = Math.min(1, Math.max(0, p));
      if (progressContainerRef.current) {
        progressContainerRef.current.setAttribute('data-progress', clamped.toFixed(3));
      }
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${clamped})`;
      }
      if (progressCometRef.current) {
        progressCometRef.current.style.transform = `translate3d(${clamped * 100}vw, 0, 0)`;
        progressCometRef.current.style.opacity =
          clamped > 0.01 && clamped < 0.995 ? '1' : '0';
      }
    };

    const step = () => {
      rafId = null;
      const diff = targetProgress - currentProgress;
      if (prefersReducedMotion || Math.abs(diff) < 0.0008) {
        currentProgress = targetProgress;
        paintProgress(currentProgress);
        return;
      }
      currentProgress += diff * 0.16;
      paintProgress(currentProgress);
      rafId = requestAnimationFrame(step);
    };

    const scheduleProgressUpdate = () => {
      targetProgress = computePageScrollProgress({
        scrollY: window.scrollY || document.documentElement.scrollTop || 0,
        scrollHeight: document.documentElement.scrollHeight,
        viewportHeight: window.innerHeight || 900,
      });
      if (prefersReducedMotion) {
        currentProgress = targetProgress;
        paintProgress(currentProgress);
        return;
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(step);
      }
    };

    paintProgress(currentProgress);
    window.addEventListener('scroll', scheduleProgressUpdate, { passive: true });
    window.addEventListener('resize', scheduleProgressUpdate, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleProgressUpdate);
      window.removeEventListener('resize', scheduleProgressUpdate);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  // Keep both markers registered to the type as the web font resolves.
  const syncSlidingIndicators = useCallback(() => {
    const activeBtn = navButtonRefs.current[normalizedActiveNavId];
    if (activeBtn) {
      const metrics = computeSlidingIndicatorMetrics({
        offsetLeft: activeBtn.offsetLeft,
        width: activeBtn.offsetWidth,
        insetPx: 4,
      });
      setActiveIndicator((prev) =>
        prev.x === metrics.x && prev.width === metrics.width ? prev : metrics
      );
    }

    if (hoveredNavId && hoveredNavId !== normalizedActiveNavId) {
      const hoverBtn = navButtonRefs.current[hoveredNavId];
      if (hoverBtn) {
        const metrics = computeSlidingIndicatorMetrics({
          offsetLeft: hoverBtn.offsetLeft,
          width: hoverBtn.offsetWidth,
          insetPx: 6,
        });
        setHoverIndicator((prev) =>
          prev.x === metrics.x && prev.width === metrics.width ? prev : metrics
        );
        return;
      }
    }
    setHoverIndicator((prev) => (prev.width === 0 ? prev : { x: prev.x, width: 0 }));
  }, [hoveredNavId, normalizedActiveNavId]);

  useLayoutEffect(() => {
    syncSlidingIndicators();
  }, [syncSlidingIndicators, useLightInk, isMobile]);

  useEffect(() => {
    const cluster = navClusterRef.current;
    if (!cluster || typeof window === 'undefined') return;

    const handleResize = () => syncSlidingIndicators();
    window.addEventListener('resize', handleResize, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(handleResize);
      ro.observe(cluster);
      for (const button of Object.values(navButtonRefs.current)) {
        if (button) ro.observe(button);
      }
    }

    // The observer catches font swaps too. Without it, wait for the first font load.
    let mounted = true;
    if (!ro && document.fonts?.ready) {
      document.fonts.ready.then(() => { if (mounted) handleResize(); });
    }

    return () => {
      mounted = false;
      window.removeEventListener('resize', handleResize);
      ro?.disconnect();
    };
  }, [syncSlidingIndicators]);

  // A native modal keeps the page below the contents out of the focus order.
  useLayoutEffect(() => {
    const drawer = mobileDrawerRef.current;
    if (!drawer || !mobileMenuActive) return;
    if (!isMobile || !visible) {
      setMobileMenuActive(false);
      return;
    }
    const body = document.body.style;
    const html = document.documentElement.style;
    const saved = [body.overflow, html.overflow];
    body.overflow = html.overflow = 'hidden';
    drawer.showModal();
    firstMobileNavRef.current?.focus({ preventScroll: true });
    return () => {
      drawer.close();
      [body.overflow, html.overflow] = saved;
    };
  }, [mobileMenuActive, isMobile, visible]);

  const handleNavClick = useCallback((targetId: string) => {
    if (mobileDrawerRef.current?.open) {
      mobileDrawerRef.current.close();
      setMobileMenuActive(false);
    }
    onNavigate(targetId);
  }, [onNavigate]);

  const handleLogoHover = useCallback(() => {
    if (!prefersReducedMotion) {
      setLogoSweepCount((c) => c + 1);
    }
  }, [prefersReducedMotion]);

  const handleLogoClick = useCallback(() => {
    if (!prefersReducedMotion) {
      if (logoConvergeTimerRef.current) clearTimeout(logoConvergeTimerRef.current);
      setIsLogoConverging(true);
      logoConvergeTimerRef.current = setTimeout(() => {
        setIsLogoConverging(false);
      }, 390);
    }
    handleNavClick('home');
  }, [handleNavClick, prefersReducedMotion]);

  const showHoverPreview = Boolean(
    hoveredNavId && hoveredNavId !== normalizedActiveNavId && hoverIndicator.width > 0
  );
  const brand = (
    <button type="button" className="folio-brand" onClick={handleLogoClick}
      onMouseEnter={handleLogoHover} onFocus={handleLogoHover}
      data-logo-state={isLogoConverging ? 'converging' : 'idle'} aria-label="Scroll to home">
      <span className={`rb-monogram ${isLogoConverging ? 'rb-logo-converge' : ''}`} aria-hidden="true">
        {logoSweepCount > 0 && !prefersReducedMotion && <i key={logoSweepCount} className="rb-logo-sweep-beam" />}
      </span>
    </button>
  );

  return (
    <>
      <nav aria-label="Primary navigation" className="folio-nav" data-active-section={sectionTheme.id}
        data-light={useLightInk} data-scrolled={isScrolled} data-visible={visible} inert={!visible}>
        <div className="folio-identity">
          {brand}
          <div data-testid="navbar-section-index" className="folio-index" aria-hidden="true">
            <i />
            {isMobile ? (
              <span key={sectionTheme.id}>
                <small>{sectionTheme.indexLabel}</small>
                <em>{NAV_ITEMS.find(item => item.id === sectionTheme.id)?.label}</em>
              </span>
            ) : <em>Rocky Babcock</em>}
          </div>
        </div>

        <div className="folio-links" ref={navClusterRef} onMouseLeave={() => setHoveredNavId(null)}>
          {NAV_ITEMS.map(({ id, label }, i) => (
            <button key={id} type="button" ref={el => { navButtonRefs.current[id] = el; }}
              aria-current={normalizedActiveNavId === id ? 'location' : undefined}
              onMouseEnter={() => setHoveredNavId(id)}
              onFocus={() => setHoveredNavId(id)} onBlur={() => setHoveredNavId(null)}
              onClick={() => handleNavClick(id)}>
              <span aria-hidden="true">0{i + 1}</span>
              {label}
            </button>
          ))}
          <span className="folio-preview" data-testid="navbar-hover-preview" aria-hidden="true"
            style={{
              opacity: showHoverPreview ? .7 : 0,
              transform: `translateX(${hoverIndicator.x}px) scaleX(${hoverIndicator.width / 100})`,
            }} />
          <span className="folio-marker" data-testid="navbar-active-indicator" aria-hidden="true"
            data-studio={shouldShowStudioActiveDot('studio', activeSection)}
            style={{
              opacity: activeIndicator.width ? 1 : 0,
              width: activeIndicator.width,
              transform: `translateX(${activeIndicator.x}px)`,
            }}>
            <i className="living-nav-shimmer" />
          </span>
        </div>

        <div className="folio-actions">
          <a href={BLOG_URL} target="_blank" rel="noreferrer" className="folio-external folio-blog">
            Blog <OutwardArrow />
          </a>
          <a href={REPOSITORY} target="_blank" rel="noreferrer" className="folio-external folio-github" aria-label="GitHub">
            <RxGithubLogo className="folio-github-icon" aria-hidden="true" />
            <span>GitHub</span><OutwardArrow />
          </a>
          <MusicControl music={music} light={useLightInk} available={visible && !mobileMenuActive} />
          <button type="button" className="folio-menu" onClick={() => setMobileMenuActive(true)}
            aria-label="Open Navigation Menu" aria-expanded={mobileMenuActive}
            aria-haspopup="dialog" aria-controls="mobile-navigation-drawer">
            <svg aria-hidden="true" width="30" height="24" viewBox="0 0 30 24" fill="none" stroke="currentColor">
              <path d="M1 7H29M1 17H19" strokeWidth="1.4" />
              <path d="M25 13Q25 17 29 17Q25 17 25 21Q25 17 21 17Q25 17 25 13Z" fill="currentColor" />
            </svg>
          </button>
        </div>

        <div className="folio-progress" ref={progressContainerRef}
          data-testid="navbar-progress-line" data-progress="0.000" aria-hidden="true">
          <div ref={progressFillRef} style={{ background: sectionTheme.accentGradient }} />
          <div ref={progressCometRef} style={{ color: sectionTheme.cometColor }} />
        </div>
      </nav>

      <dialog id="mobile-navigation-drawer" className="folio-drawer" ref={mobileDrawerRef}
        aria-label="Mobile navigation menu" data-nav-mode={mobileMenuActive ? 'open' : 'closed'}
        onCancel={event => { event.preventDefault(); setMobileMenuActive(false); }}>
        <div className="folio-sheet">
          <header>
            {brand}
            <button type="button" aria-label="Close Navigation Menu" onClick={() => setMobileMenuActive(false)}>
              <svg aria-hidden="true" width="24" height="24" fill="none" stroke="currentColor">
                <path d="M2 2L22 22M22 2L2 22" strokeWidth="1.3" />
              </svg>
            </button>
          </header>
          <div className="folio-directory">
            <div className="folio-heading">
              <span>Contents</span>
              <svg className="folio-luna" aria-hidden="true" viewBox="0 0 180 96" fill="none" stroke="currentColor">
                <g transform="translate(90 48) rotate(-17)">
                  <ellipse rx="82" ry="23" strokeWidth=".7" />
                  <ellipse rx="72" ry="32" strokeWidth=".5" strokeDasharray="1 3" />
                  <circle cx="-64" cy="14" r="2" fill="currentColor" />
                  <circle cx="78" cy="-7" r="2" fill="currentColor" />
                </g>
                <circle cx="90" cy="48" r="32" strokeDasharray="1 3" opacity=".6" />
                <path d="M90 25A23 23 0 1 0 112 55A19 19 0 0 1 90 25Z" fill="#fff2cf" />
                <path d="M104 20Q105 34 115 35Q105 36 104 49Q103 36 93 35Q103 34 104 20Z" fill="currentColor" />
              </svg>
            </div>
            <ol>
              {NAV_ITEMS.map(({ id, label }, index) => (
                <li key={id} style={{ animationDelay: `${60 + index * 50}ms` }}>
                  <button type="button" ref={index === 0 ? firstMobileNavRef : undefined}
                    onClick={() => handleNavClick(id)} aria-current={normalizedActiveNavId === id ? 'location' : undefined}>
                    <span aria-hidden="true">0{index + 1}</span>{label}
                    <svg aria-hidden="true" width="36" height="16" viewBox="0 0 36 16" fill="none" stroke="currentColor">
                      <path d="M1 8H34M27 1L34 8L27 15" />
                    </svg>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <footer>
            <div>
              <a href={BLOG_URL} target="_blank" rel="noreferrer">Blog <OutwardArrow /></a>
              <a href={REPOSITORY} target="_blank" rel="noreferrer">GitHub <OutwardArrow /></a>
              <button type="button" onClick={music.toggleMute}>{musicAction[music.status]} music</button>
            </div>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </footer>
        </div>
      </dialog>
    </>
  );
});

Navbar.displayName = 'Navbar';
