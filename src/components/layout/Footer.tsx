import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ChapterArc } from '../ceremony/ChapterArc';
import {
  RxGithubLogo,
  RxDiscordLogo,
  RxInstagramLogo,
  RxTwitterLogo,
  RxLinkedinLogo,
} from 'react-icons/rx';
import { FaYoutube, FaSpotify, FaTelegramPlane } from 'react-icons/fa';
import { onScrolledIntoView } from '../../utils';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities';
import { SiteData } from '../../types';
import {
  FOOTER_SIGNATURE_STROKES,
  SIGNATURE_FINISHING_SHEEN_MS,
  SIGNATURE_PEN_ARRIVAL_MS,
  resolveFooterPlatformBrand,
  type SignatureAnimPhase,
} from './footerSignatureLogic';
import { BackToTopButton } from './BackToTopButton';
import { ContactAddress } from './ContactAddress';
import { Crescent, MoonlitSky } from '../ceremony/MoonlitSky';
import { CelestialDial } from '../ceremony/CelestialDial';
import './contact.css';

interface FooterProps {
  siteData?: SiteData | null;
  onNavigateRoute?: (path: string) => void;
}

const SIGNATURE_STROKE_PATHS = [
  {
    id: 'path-1',
    strokeWidth: 5.3,
    d: 'M 60 180 C 70 130, 110 65, 155 60 C 185 56, 210 78, 200 115 C 190 150, 150 180, 125 185 C 110 188, 100 175, 105 150 L 135 65',
  },
  {
    id: 'path-2',
    strokeWidth: 4.6,
    d: 'M 147 132 C 167 135, 190 155, 200 185 C 205 198, 218 200, 230 185 C 242 165, 270 160, 280 180 C 286 195, 274 205, 260 205 C 246 205, 240 195, 248 182 C 258 170, 275 175, 292 185 M 305 178 C 298 172, 288 178, 292 190 C 296 202, 310 204, 324 194 C 335 175, 355 100, 365 95 C 372 92, 375 102, 365 135 L 350 202 M 355 178 C 370 172, 385 182, 380 195 C 378 200, 385 202, 395 194',
  },
  {
    id: 'path-3',
    strokeWidth: 4.6,
    d: 'M 395 194 C 402 180, 414 176, 422 188 L 426 200 C 435 182, 448 178, 456 190 L 458 205 C 455 230, 440 280, 420 295 C 402 308, 385 295, 402 270 C 418 245, 460 210, 500 185',
  },
  {
    id: 'path-4',
    strokeWidth: 5.0,
    d: 'M 515 205 L 555 55 C 560 38, 545 42, 532 65 L 510 150 C 510 150, 535 115, 570 110 C 600 105, 615 125, 602 155 C 590 178, 560 185, 535 182 C 565 180, 610 178, 618 210 C 624 235, 600 252, 565 250 C 525 248, 500 230, 518 200 M 625 202 C 638 180, 662 178, 670 195 C 675 208, 665 218, 650 218 C 636 218, 630 206, 640 192 C 650 180, 668 185, 678 216 M 678 216 C 690 195, 715 105, 725 100 C 732 96, 735 108, 725 140 L 715 210 C 720 218, 735 216, 745 202 M 758 190 C 750 184, 740 190, 744 204 C 748 215, 764 216, 778 206 C 788 192, 805 190, 812 205 C 816 216, 808 225, 796 225 C 784 225, 778 216, 786 204 C 794 194, 808 198, 822 208 M 840 190 C 832 184, 822 190, 826 204 C 830 215, 846 216, 860 206 C 870 185, 890 115, 900 110 C 906 106, 908 115, 900 145 L 888 208 M 894 186 C 906 180, 918 188, 914 200 C 911 208, 922 208, 936 198 C 960 180, 990 170, 1020 166',
  },
] as const;

// Structured link matrix with global community and social platforms
export const FOOTER_DATA = [
  {
    title: 'Community',
    data: [
      {
        name: 'GitHub',
        icon: RxGithubLogo,
        link: 'https://github.com/RockyBabcock',
      },
      {
        name: 'Twitter / X',
        icon: RxTwitterLogo,
        link: 'https://x.com/RockyBabcock',
      },
      {
        name: 'Discord',
        icon: RxDiscordLogo,
        link: 'https://discord.com',
      },
      {
        name: 'YouTube',
        icon: FaYoutube,
        link: 'https://youtube.com',
      },
    ],
  },
  {
    title: 'Social & Audio',
    data: [
      {
        name: 'LinkedIn',
        icon: RxLinkedinLogo,
        link: 'https://linkedin.com',
      },
      {
        name: 'Instagram',
        icon: RxInstagramLogo,
        link: 'https://instagram.com',
      },
      {
        name: 'Spotify Sound',
        icon: FaSpotify,
        link: 'https://open.spotify.com',
      },
      {
        name: 'Telegram',
        icon: FaTelegramPlane,
        link: 'https://t.me',
      },
    ],
  },
];

export const Footer: React.FC<FooterProps> = memo(({ siteData, onNavigateRoute }) => {
  const { prefersReducedMotion } = useDeviceCapabilities();
  const signatureSvgRef = useRef<SVGSVGElement>(null);
  const bloomWaveRectRef = useRef<SVGRectElement>(null);
  const signaturePath1 = useRef<SVGPathElement>(null);
  const signaturePath2 = useRef<SVGPathElement>(null);
  const signaturePath3 = useRef<SVGPathElement>(null);
  const signaturePath4 = useRef<SVGPathElement>(null);
  const strokeRefs = [signaturePath1, signaturePath2, signaturePath3, signaturePath4];
  const signatureAnimationsRef = useRef<Animation[]>([]);
  const signatureTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clickFeedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentYear = new Date().getFullYear();
  const [signaturePhase, setSignaturePhase] = useState<SignatureAnimPhase>('idle');
  const [isFooterVisible, setIsFooterVisible] = useState<boolean>(false);
  const [isSignatureHovered, setIsSignatureHovered] = useState<boolean>(false);
  const hoverGradient = useRef<SVGRadialGradientElement>(null);
  const [clickedPlatform, setClickedPlatform] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (clickFeedbackTimerRef.current) clearTimeout(clickFeedbackTimerRef.current);
    };
  }, []);

  const handlePlatformClick = useCallback((platformName: string) => {
    setClickedPlatform(platformName);
    if (clickFeedbackTimerRef.current) clearTimeout(clickFeedbackTimerRef.current);
    clickFeedbackTimerRef.current = setTimeout(() => {
      setClickedPlatform(null);
    }, 450);
  }, []);

  const handleSignaturePointerMove = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    const svg = signatureSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const cx = Math.max(0, Math.min(1020, ((e.clientX - rect.left) / rect.width) * 1020));
    const cy = Math.max(0, Math.min(320, ((e.clientY - rect.top) / rect.height) * 320));
    hoverGradient.current?.setAttribute('cx', String(Math.round(cx)));
    hoverGradient.current?.setAttribute('cy', String(Math.round(cy)));
  }, []);

  // 5-Stage Author Signature Ceremony triggered on first entry into Footer viewport
  useEffect(() => {
    const containerEl = signatureSvgRef.current?.parentElement;
    if (!containerEl) return;

    const pathRefs = [
      signaturePath1.current,
      signaturePath2.current,
      signaturePath3.current,
      signaturePath4.current,
    ];

    const pathLengths = pathRefs.map((pathEl) => {
      if (!pathEl) return 0;
      const total = typeof pathEl.getTotalLength === 'function' ? pathEl.getTotalLength() : 0;
      const safeLen = Number.isFinite(total) && total > 0 ? Math.ceil(total) : 600;
      pathEl.style.strokeDasharray = `${safeLen}`;
      pathEl.style.strokeDashoffset = prefersReducedMotion ? '0' : `${safeLen}`;
      return safeLen;
    });

    if (prefersReducedMotion) {
      setSignaturePhase('resting');
      setIsFooterVisible(true);
      return;
    }

    setSignaturePhase('idle');
    let isCancelled = false;

    const cancelAllAnimationsAndTimers = () => {
      signatureTimersRef.current.forEach((id) => clearTimeout(id));
      signatureTimersRef.current = [];
      signatureAnimationsRef.current.forEach((anim) => {
        try {
          anim.cancel();
        } catch {
          // Safe cleanup on detach/unmount
        }
      });
      signatureAnimationsRef.current = [];
    };

    let isInView = false;
    const syncVisibility = () => {
      if (isCancelled) return;
      const visible = isInView && !document.hidden;
      setIsFooterVisible(visible);
      signatureAnimationsRef.current.forEach((anim) => {
        try {
          if (visible && anim.playState === 'paused') {
            anim.play();
          } else if (!visible && anim.playState === 'running') {
            anim.pause();
          }
        } catch {
          // Ignore finished or detached animations
        }
      });
    };
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isInView = entry.isIntersecting;
      syncVisibility();
    }, { threshold: 0.05 });
    document.addEventListener('visibilitychange', syncVisibility);
    visibilityObserver.observe(containerEl);

    const cleanupObserver = onScrolledIntoView(
      containerEl,
      () => {
        if (isCancelled) return;

        // Stage 1: Pen Arrival (luminous point alights smoothly at first stroke origin)
        setSignaturePhase('arriving');

        const startWritingTimer = setTimeout(() => {
          if (isCancelled) return;
          // Stage 2: Sequential Natural Handwriting
          setSignaturePhase('drawing');

          const finishedPromises: Promise<unknown>[] = [];
          const createdAnimations: Animation[] = [];

          pathRefs.forEach((pathEl, idx) => {
            const spec = FOOTER_SIGNATURE_STROKES[idx];
            const length = pathLengths[idx];
            if (!pathEl || !spec || typeof pathEl.animate !== 'function') return;

            const anim = pathEl.animate(
              [{ strokeDashoffset: `${length}` }, { strokeDashoffset: '0' }],
              {
                duration: spec.durationMs,
                delay: spec.delayMs,
                easing: spec.easing,
                fill: 'forwards',
              }
            );
            createdAnimations.push(anim);
            if (anim.finished) {
              finishedPromises.push(anim.finished.catch(() => undefined));
            }
          });

          signatureAnimationsRef.current = createdAnimations;
          syncVisibility();

          let hasFinishedDraw = false;
          const finishDraw = () => {
            if (isCancelled || hasFinishedDraw) return;
            hasFinishedDraw = true;

            pathRefs.forEach((pathEl) => {
              if (pathEl) {
                pathEl.style.strokeDashoffset = '0';
              }
            });
            signatureAnimationsRef.current.forEach((anim) => {
              try {
                anim.cancel();
              } catch {
                // Ignore if element detached
              }
            });
            signatureAnimationsRef.current = [];

            // Stage 3: Signature Bloom (light wave sweeping across the full completed signature)
            setSignaturePhase('bloom');

            if (bloomWaveRectRef.current && typeof bloomWaveRectRef.current.animate === 'function') {
              try {
                const sheen = bloomWaveRectRef.current.animate(
                  [
                    { transform: 'translate3d(-320px, 0, 0)' },
                    { transform: 'translate3d(1180px, 0, 0)' },
                  ],
                  {
                    duration: SIGNATURE_FINISHING_SHEEN_MS,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  }
                );
                signatureAnimationsRef.current.push(sheen);
                syncVisibility();
              } catch {
                // Ignore SVG animation fallback
              }
            }

            const restTimer = setTimeout(() => {
              if (!isCancelled) {
                signatureAnimationsRef.current.forEach((anim) => anim.cancel());
                signatureAnimationsRef.current = [];
                // Stage 4: Serene Resting State
                setSignaturePhase('resting');
              }
            }, SIGNATURE_FINISHING_SHEEN_MS);
            signatureTimersRef.current.push(restTimer);
          };

          const maxDrawMs = Math.max(
            ...FOOTER_SIGNATURE_STROKES.map((s) => s.delayMs + s.durationMs)
          );
          const fallbackFinishTimer = setTimeout(finishDraw, maxDrawMs + 80);
          signatureTimersRef.current.push(fallbackFinishTimer);

          Promise.all(finishedPromises).then(finishDraw);
        }, SIGNATURE_PEN_ARRIVAL_MS);

        signatureTimersRef.current.push(startWritingTimer);

        return cancelAllAnimationsAndTimers;
      },
      0.2
    );

    return () => {
      isCancelled = true;
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
      cleanupObserver();
      cancelAllAnimationsAndTimers();
    };
  }, [prefersReducedMotion]);

  const isSignatureComplete = signaturePhase === 'bloom' || signaturePhase === 'resting';

  return (
    <footer id="contact" aria-label="Footer & Contact" data-seal-active={isFooterVisible}>
      <MoonlitSky light="dusk" />
      <ChapterArc chapter="contact" />
      <div className="contact-letter">
        <div className="contact-invitation">
          <p className="contact-kicker">Correspondence</p>
          <h2>get in <em>touch</em></h2>
          <p className="contact-note">
            {siteData?.availablity_date && siteData.availablity_date !== 'TBD'
              ? 'I’m available for select architecture and full-stack creative engineering projects.'
              : 'I work on autonomous AI and creative engineering. Write to me about a project or a technical question.'}
          </p>
          <ContactAddress />
        </div>
        <div className="contact-seal">
          <div className="seal-dial" aria-hidden="true">
            <CelestialDial crest />
            <svg className="seal-inscription" viewBox="-150 -150 300 300">
              <defs>
                <path id="seal-north" d="M-99 0A99 99 0 0 1 99 0" />
                <path id="seal-south" d="M-107 0A107 107 0 0 0 107 0" />
              </defs>
              <text textAnchor="middle" fill="currentColor">
                <textPath href="#seal-north" startOffset="50%">ROCKY BABCOCK</textPath>
                <textPath href="#seal-south" startOffset="50%">LIVING DIGITAL MUSEUM</textPath>
              </text>
              <circle r="88" stroke="currentColor" strokeWidth=".6" opacity=".6" fill="none" />
              <path d="M0 53 7 63 0 73-7 63Z" stroke="currentColor" fill="#9f3049" />
              <circle cy="63" r="2" fill="currentColor" />
              <g transform="translate(0 -63) scale(.37)"><Crescent /></g>
            </svg>
          </div>
          <div className="seal-writing">
            <svg
              ref={signatureSvgRef}
              id="signature"
              data-signature-phase={signaturePhase}
              onPointerEnter={() => setIsSignatureHovered(true)}
              onPointerLeave={() => setIsSignatureHovered(false)}
              onPointerMove={handleSignaturePointerMove}
              className={`w-full h-auto transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.02] select-none ${
                signaturePhase === 'bloom'
                  ? 'footer-signature-finishing'
                  : signaturePhase === 'resting'
                  ? `${
                      isFooterVisible
                        ? 'footer-signature-resting'
                        : 'footer-signature-resting footer-signature-paused'
                    } ${isSignatureHovered ? 'footer-signature-hover-luster' : ''}`
                  : ''
              }`}
              viewBox="0 0 1030 320"
              aria-label="Rocky Babcock handwritten signature"
            >
              <defs>
                <linearGradient id="footer-signature-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="50%" stopColor="#fce2b2" />
                  <stop offset="100%" stopColor="#ffffff" />
                </linearGradient>

                <linearGradient id="footer-bloom-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="35%" stopColor="#e9d5ff" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#ffffff" stopOpacity="1" />
                  <stop offset="65%" stopColor="#c4b5fd" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>

                <radialGradient
                  id="footer-hover-spot-grad"
                  ref={hoverGradient}
                  cx="510" cy="160"
                  r="175"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
                  <stop offset="45%" stopColor="#e9d5ff" stopOpacity="0.58" />
                  <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
                </radialGradient>

                {/* Travelling mask clip for Stage 3 Signature Bloom */}
                <clipPath id="footer-bloom-clip">
                  <rect
                    ref={bloomWaveRectRef}
                    x="0"
                    y="0"
                    width="280"
                    height="320"
                    style={{ transform: 'translate3d(-320px, 0, 0)' }}
                  />
                </clipPath>
              </defs>

              {/* Base 4 calligraphic strokes */}
              <g stroke="url(#footer-signature-grad)" fill="none" strokeLinecap="round"
                strokeLinejoin="round" strokeOpacity=".95">
                {SIGNATURE_STROKE_PATHS.map(({ id, d, strokeWidth }, index) => (
                  <path key={id} ref={strokeRefs[index]} className={id} strokeWidth={strokeWidth} d={d} />
                ))}
              </g>

              {/* Stage 1: Pen Arrival luminous point at opening origin (60, 180) */}
              {signaturePhase === 'arriving' && (
                <g className="footer-pen-arrival" aria-hidden="true">
                  <circle cx="60" cy="180" r="18" fill="rgba(192, 132, 252, 0.25)" />
                  <circle cx="60" cy="180" r="6" fill="#ffffff" />
                </g>
              )}

              {/* Stage 3: Travelling Signature Bloom light wave along full stroke contour */}
              {signaturePhase === 'bloom' && (
                <g clipPath="url(#footer-bloom-clip)" stroke="url(#footer-bloom-grad)" aria-hidden="true">
                  {SIGNATURE_STROKE_PATHS.map((stroke) => (
                    <path
                      key={`bloom-${stroke.id}`}
                      d={stroke.d}
                      style={{
                        fill: 'none',
                        strokeWidth: stroke.strokeWidth + 2.4,
                        strokeLinecap: 'round',
                        strokeLinejoin: 'round',
                      }}
                    />
                  ))}
                </g>
              )}

              {/* Stage 5: Restrained cursor-tracked local luster on hover (never replays stroke draw) */}
              {isSignatureComplete && isSignatureHovered && (
                <g stroke="url(#footer-hover-spot-grad)" aria-hidden="true">
                  {SIGNATURE_STROKE_PATHS.map((stroke) => (
                    <path
                      key={`hover-${stroke.id}`}
                      d={stroke.d}
                      style={{
                        fill: 'none',
                        strokeWidth: stroke.strokeWidth + 1.6,
                        strokeLinecap: 'round',
                        strokeLinejoin: 'round',
                      }}
                    />
                  ))}
                </g>
              )}

              {/* Restrained post-draw starlight sparkle glints */}
              {isSignatureComplete && (
                <g
                  className={`footer-signature-sparkle transition-opacity duration-700 ${
                    signaturePhase === 'bloom' ? 'opacity-95' : 'opacity-65'
                  }`}
                >
                  <g transform="translate(155, 58) scale(0.45)">
                    <path
                      fill="#ffffff"
                      d="M 0 -16 Q 0 0 16 0 Q 0 0 0 16 Q 0 0 -16 0 Q 0 0 0 -16 Z"
                    />
                  </g>
                  <g transform="translate(605, 120) scale(0.4)">
                    <path
                      fill="#ffffff"
                      d="M 0 -14 Q 0 0 14 0 Q 0 0 0 14 Q 0 0 -14 0 Q 0 0 0 -14 Z"
                    />
                  </g>
                  <g transform="translate(1015, 166) scale(0.45)">
                    <path
                      fill="#ffffff"
                      d="M 0 -18 Q 0 0 18 0 Q 0 0 0 18 Q 0 0 -18 0 Q 0 0 0 -18 Z"
                    />
                  </g>
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>

      <div className="contact-index">
        <div className="contact-brand">
          <a href="#home" aria-label="Rocky Babcock Portfolio Home" onClick={(event) => {
            if (onNavigateRoute) {
              event.preventDefault();
              onNavigateRoute('/');
            }
          }}>
            <img src="/assets/imgs/logo-rb-cyber.svg" alt="" width={106} height={49} loading="lazy" />
          </a>
          <p>Designed &amp; engineered as a living digital museum.</p>
          <a href="https://github.com/rockybuildingaiweb3-boop/rocky-homepage-unfinished"
            target="_blank" rel="noreferrer">
            Open source on GitHub
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 13 13 3M3 3H13V13" stroke="currentColor" fill="none" />
            </svg>
          </a>
        </div>
        <div className="contact-links">
          {FOOTER_DATA.map((column) => (
            <div key={column.title} className="contact-group">
              <h3 className="contact-kicker">
                {column.title}
              </h3>
              <ul className="list-none p-0 m-0">
                {column.data.map(({ icon: Icon, name, link }) => {
                  const brand = resolveFooterPlatformBrand(name);
                  const isClicked = clickedPlatform === name;

                  return (
                    <li key={name}>
                      <a
                        href={link}
                        target="_blank"
                        rel="noreferrer noopener"
                        data-cursor="pointer"
                        data-platform={brand.id}
                        data-clicked={isClicked ? 'true' : 'false'}
                        onClick={() => handlePlatformClick(name)}
                        className={`group relative inline-flex items-center justify-between gap-3 py-1 pr-1 no-underline text-white/60 hover:text-white transition-all duration-200 text-xs sm:text-[13px] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 rounded ${
                          isClicked ? 'brightness-125' : ''
                        }`}
                      >
                        <span className="inline-flex items-center min-w-0">
                          {Icon && (
                            <span
                              className="text-xs text-white/45 transition-all duration-250 mr-2.5 shrink-0 group-hover:scale-110"
                              style={{
                                color: undefined,
                              }}
                            >
                              <Icon className={`transition-colors duration-250 ${brand.accentTextClass}`} />
                            </span>
                          )}
                          <span
                            className={`whitespace-nowrap transition-colors duration-250 ${brand.accentTextClass}`}
                          >
                            {name}
                          </span>
                        </span>

                        {/* Subtle miniature external link arrow */}
                        <span
                          aria-hidden="true"
                          className={`text-[10px] font-mono text-white/45 opacity-75 group-hover:opacity-100 -translate-x-0.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 ${brand.accentTextClass}`}
                        >
                          &#8599;&#xfe0e;
                        </span>

                        {/* Left-to-right expanding brand-gradient underline */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute left-0 right-0 bottom-0 h-[1px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] rounded-full"
                          style={{
                            background: brand.underlineGradient,
                            opacity: isClicked ? 1 : 0.85,
                            transform: isClicked ? 'scaleX(1)' : undefined,
                          }}
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <div className="contact-return">
          <BackToTopButton />
          <span>Back to top</span>
        </div>
      </div>
      <div className="contact-credit">
        <span>&copy; {currentYear} Rocky Babcock</span>
        <span aria-hidden="true">Fin.</span>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';

export default Footer;
