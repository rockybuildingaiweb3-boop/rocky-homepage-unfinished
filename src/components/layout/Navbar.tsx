import React, { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { RxGithubLogo } from 'react-icons/rx';
import './navigation.css';
import { Contents } from './Contents';
import { chapters as NAV_ITEMS } from '../../data/site/chapters';
import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import { BLOG_PAGES } from '../../data/site/blog';
import { CONTACT_EMAIL, SITE_REPOSITORY } from '../../data/site/siteData';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities';
import { MusicControl, musicLabel } from './MusicControl';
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

function OutwardArrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor">
      <path d="M2 14L14 2M3 2H14V13" />
    </svg>
  );
}

type NavItemId = (typeof NAV_ITEMS)[number]['id'];

export const Navbar: React.FC<NavbarProps> = memo(({ onNavigate, activeSection = 'home', visible = true, moonlit = false }) => {
  // Defer the illustrations until the first visit and retain them through the exit fade.
  const [menu, setMenu] = useState<'unseen' | 'open' | 'closed'>('unseen');
  const menuActive = menu === 'open';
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
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [language, setLanguage] = useReadingLanguage();
  const zh = language === 'zh-CN';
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
    !moonlit && activeSection === 'home' && backdropState.isLightHeroBackdrop && !menuActive;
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
  }, [syncSlidingIndicators, useLightInk, isMobile, language]);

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
    const drawer = drawerRef.current;
    if (!drawer || !menuActive) return;
    if (!visible) {
      setMenu('closed');
      return;
    }
    const body = document.body.style;
    const html = document.documentElement.style;
    const saved = [body.overflow, html.overflow];
    body.overflow = html.overflow = 'hidden';
    drawer.showModal();
    drawer.querySelector<HTMLAnchorElement>('.folio-door[aria-current]')?.focus({ preventScroll: true });
    return () => {
      drawer.close();
      // A rotation can move the trigger to the opposite side of the header.
      [body.overflow, html.overflow] = saved;
      document.querySelector<HTMLButtonElement>('.folio-menu')?.focus({ preventScroll: true });
    };
  }, [menuActive, visible]);

  const handleNavClick = useCallback((targetId: string, keyboard = false) => {
    if (drawerRef.current?.open) {
      setMenu('closed');
      // Allow the dialog to release the scroll lock and restore its trigger first.
      requestAnimationFrame(() => {
        onNavigate(targetId);
        const selector = targetId === 'studio' ? '.studio-window' : '#' + targetId;
        document.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
      });
      return;
    }
    onNavigate(targetId);
    if (keyboard) {
      const selector = targetId === 'studio' ? '.studio-window' : '#' + targetId;
      document.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
    }
  }, [onNavigate]);

  const handleLogoHover = useCallback(() => {
    if (!prefersReducedMotion) {
      setLogoSweepCount((c) => c + 1);
    }
  }, [prefersReducedMotion]);

  const handleLogoClick = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    if (!prefersReducedMotion) {
      if (logoConvergeTimerRef.current) clearTimeout(logoConvergeTimerRef.current);
      setIsLogoConverging(true);
      logoConvergeTimerRef.current = setTimeout(() => {
        setIsLogoConverging(false);
      }, 390);
    }
    handleNavClick('home', event.detail === 0);
  }, [handleNavClick, prefersReducedMotion]);

  const showHoverPreview = Boolean(
    hoveredNavId && hoveredNavId !== normalizedActiveNavId && hoverIndicator.width > 0
  );
  const edition = (
    <button type="button" className="folio-edition" lang={zh ? 'en' : 'zh-CN'}
      title={zh ? 'Switch to English' : '切换为中文'} aria-label={zh ? 'Switch to English' : '切换为中文'}
      onClick={() => setLanguage(zh ? 'en' : 'zh-CN')}>
      <svg viewBox="-15 -15 30 30" width="25" height="25" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.15">
        <circle r="10" /><ellipse rx="4.7" ry="10" />
        <path d="M-10 0H10M-8-6Q0-3 8-6M-8 6Q0 3 8 6" />
        <g className="edition-star">
          <path d="M10-15Q10-10 15-10Q10-10 10-5Q10-10 5-10Q10-10 10-15Z" fill="currentColor" />
        </g>
      </svg>
      <span key={language}>{zh ? 'EN' : '中文'}</span>
    </button>
  );
  const menuButton = (
    <button type="button" className="folio-menu" onClick={() => setMenu('open')}
      title={zh ? '展览目录' : 'Table of contents'} aria-label={zh ? '打开展览目录' : 'Open Navigation Menu'} aria-expanded={menuActive}
      aria-haspopup="dialog" aria-controls="mobile-navigation-drawer">
      {!isMobile && <span>{zh ? '目录' : 'Index'}</span>}
      <svg aria-hidden="true" width="30" height="24" viewBox="0 0 30 24" fill="none" stroke="currentColor">
        <path d="M1 7H29M1 17H19" strokeWidth="1.4" />
        <path d="M25 13Q25 17 29 17Q25 17 25 21Q25 17 21 17Q25 17 25 13Z" fill="currentColor" />
      </svg>
    </button>
  );
  const brand = (
    <button type="button" className="folio-brand" onClick={handleLogoClick}
      onMouseEnter={handleLogoHover} onFocus={handleLogoHover}
      data-logo-state={isLogoConverging ? 'converging' : 'idle'} aria-label={zh ? '返回首页' : 'Scroll to home'}>
      <span className={`rb-monogram ${isLogoConverging ? 'rb-logo-converge' : ''}`} aria-hidden="true">
        {logoSweepCount > 0 && !prefersReducedMotion && <i key={logoSweepCount} className="rb-logo-sweep-beam" />}
      </span>
    </button>
  );

  return (
    <>
      <nav aria-label={zh ? '主导航' : 'Primary navigation'} className="folio-nav" data-active-section={sectionTheme.id}
        data-light={useLightInk} data-scrolled={isScrolled} data-visible={visible} inert={!visible}>
        <div className="folio-identity">
          {brand}
          {isMobile ? (
            <div data-testid="navbar-section-index" className="folio-index" aria-hidden="true">
              <i />
              <span key={sectionTheme.id}>
                <small>{sectionTheme.indexLabel}</small>
                <em>{NAV_ITEMS.find(item => item.id === sectionTheme.id)?.[zh ? 'cn' : 'label']}</em>
              </span>
            </div>
          ) : <>{menuButton}{edition}</>}
        </div>

        <div className="folio-links" ref={navClusterRef} onMouseLeave={() => setHoveredNavId(null)}>
          {NAV_ITEMS.map(({ id, label, cn }, i) => (
            <button key={id} type="button" ref={el => { navButtonRefs.current[id] = el; }}
              aria-current={normalizedActiveNavId === id ? 'location' : undefined}
              onMouseEnter={() => setHoveredNavId(id)}
              onFocus={() => setHoveredNavId(id)} onBlur={() => setHoveredNavId(null)}
              onClick={event => handleNavClick(id, event.detail === 0)}>
              <span aria-hidden="true">0{i + 1}</span>
              {zh ? cn : label}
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
          <a href={BLOG_PAGES[language]} target="_blank" rel="noreferrer" className="folio-external folio-blog">
            {zh ? '博客' : 'Blog'} <OutwardArrow />
          </a>
          <a href={SITE_REPOSITORY} target="_blank" rel="noreferrer" className="folio-external folio-github" aria-label="GitHub">
            <RxGithubLogo className="folio-github-icon" aria-hidden="true" />
            <span>GitHub</span><OutwardArrow />
          </a>
          {isMobile && edition}
          <MusicControl music={music} light={useLightInk} available={visible && !menuActive} />
          {isMobile && menuButton}
        </div>

        <div className="folio-progress" ref={progressContainerRef}
          data-testid="navbar-progress-line" data-progress="0.000" aria-hidden="true">
          <div ref={progressFillRef} style={{ background: sectionTheme.accentGradient }} />
          <div ref={progressCometRef} style={{ color: sectionTheme.cometColor }} />
        </div>
      </nav>

      <dialog id="mobile-navigation-drawer" className="folio-drawer" ref={drawerRef}
        aria-labelledby="directory-heading" data-nav-mode={menuActive ? 'open' : 'closed'}
        onCancel={event => { event.preventDefault(); setMenu('closed'); }}>
        <div className="folio-sheet">
          <header>
            {brand}
            <div className="folio-reading" role="group" aria-label={zh ? '阅读语言' : 'Reading language'}>
              <button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
              <button type="button" lang="zh-CN" aria-pressed={language === 'zh-CN'} onClick={() => setLanguage('zh-CN')}>中文</button>
            </div>
            <button type="button" aria-label={zh ? '关闭展览目录' : 'Close Navigation Menu'} onClick={() => setMenu('closed')}>
              <svg aria-hidden="true" width="24" height="24" fill="none" stroke="currentColor">
                <path d="M2 2L22 22M22 2L2 22" strokeWidth="1.3" />
              </svg>
            </button>
          </header>
          {menu !== 'unseen' && <Contents current={normalizedActiveNavId} navigate={handleNavClick} />}
          <footer>
            <div>
              <a href={BLOG_PAGES[language]} target="_blank" rel="noreferrer">{zh ? '博客' : 'Blog'} <OutwardArrow /></a>
              <a href={SITE_REPOSITORY} target="_blank" rel="noreferrer">GitHub <OutwardArrow /></a>
              <button type="button" onClick={music.toggleMute}>{musicLabel(music.status, zh)}</button>
            </div>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </footer>
        </div>
      </dialog>
    </>
  );
});

Navbar.displayName = 'Navbar';
