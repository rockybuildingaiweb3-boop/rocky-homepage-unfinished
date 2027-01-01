import { workAddress, linkedWork } from './workLink';
import { rememberPlace, restorePlace } from './readingPlace';
import { readingHref, resolveLanguage } from '../../data/site/reading';
import { describe, it } from 'node:test';
import { social, socialDestination, socialGroups } from '../../data/site/social';
import { chapters, chapterFromHash } from '../../data/site/chapters';
import { blankNote, hasDraft, postcardDraft, type WritingPlace } from '../../data/site/postcardDraft';
import { letters, draftLink, draftSubject, NOTE_LIMIT } from '../../data/site/correspondence';
import { CONTACT_EMAIL, GITHUB_PROFILE, SITE_REPOSITORY } from '../../data/site/siteData';
import { reflectionAt } from '../opening/reflection';
import { getOpeningFrame, actMarkers, openingTimeAt, ARRIVAL_MS } from '../opening/timeline';
import { gardenLetter, LETTER_JOURNAL_ID } from '../../data/site/gardenLetter';
import { STUDIO_PROJECTS } from '../../data/studioProjects';
import { plateStudies } from '../../data/plateStudies';
import { studioStories } from '../../data/studioStories';
import assert from 'node:assert/strict';
import {
  computeHeroMouseParallax,
  computeHeroParallaxMetrics,
  computeMagneticCtaOffset,
  resolveActiveSection,
  sectionAtScroll,
} from './heroParallax';
import {
  computeMeshCenterOffsetX,
  galleryExposure,
  galleryRelease,
  galleryStep,
  galleryGlide,
  releaseSlope,
  galleryIndex,
  nextPrint,
  galleryPose,
  galleryTarget,
  computeNextStudioSnapTarget,
  nearestStudioStop,
  studioPageForItem,
  studioTrackStops,
  advanceStudioTrack,
  resolveStudioKeyboardAction,
  resolveStudioTouchAxis,
  resolveStudioWheelIntent,
  shouldStudioLoopContinue,
} from '../../components/studio/studioLoopLogic';
import {
  computeNavbarBackdropState,
  computePageScrollProgress,
  computeSlidingIndicatorMetrics,
  resolveNavbarSectionTheme,
  shouldShowStudioActiveDot,
} from '../../components/layout/navbarLogic';
import {
  BACK_TO_TOP_RING_RADIUS,
  computeBackToTopRingMetrics,
  easeInOutQuart,
  FOOTER_SIGNATURE_STROKES,
  getTotalSignatureDrawDurationMs,
  resolveFooterPlatformBrand,
  SIGNATURE_FINISHING_SHEEN_MS,
  SIGNATURE_PEN_ARRIVAL_MS,
} from '../../components/layout/footerSignatureLogic';
import { resolveSkillIcon } from '../../components/skills/iconResolver';
import {
  classifyViewportWidth,
  computeStudioWebGLEligibility,
  isMobileViewportWidth,
} from '../../features/device/deviceCapabilities';

describe('Opening and garden handoff', () => {
  it('allows the boat to revisit every percentage including the pen rest without exiting', () => {
    for (let step = 0; step <= 100; step++) {
      const time = openingTimeAt(step);
      assert.equal(getOpeningFrame(time).displayProgress, step);
      if (step) assert.ok(time > openingTimeAt(step - 1));
    }
    assert.equal(openingTimeAt(70), 3590);
    assert.ok(openingTimeAt(71) > 3770);
    assert.equal(openingTimeAt(-1), 0);
    assert.equal(openingTimeAt(NaN), 0);
    assert.equal(openingTimeAt(101), ARRIVAL_MS);
    assert.equal(getOpeningFrame(openingTimeAt(100)).phase, 'ARRIVAL');
  });

  it('connects both versions of the garden letter to the promised pair of essays', () => {
    const journal = STUDIO_PROJECTS.find(project => project.id === LETTER_JOURNAL_ID);
    assert.ok(journal?.readings);
    assert.ok(journal.links?.some(item => item.link === 'https://imrocky.cv/'));
    assert.ok(journal.links?.some(item => item.type === 'github'));
    const links = new Set<string>();
    for (const locale of ['en', 'zh-CN'] as const) {
      assert.ok(gardenLetter[locale].action.includes(journal.title));
      const readings = journal.readings[locale];
      assert.equal(readings.length, 2);
      for (const reading of readings) {
        assert.ok(reading.title.trim());
        const url = new URL(reading.href);
        assert.equal(url.origin, 'https://imrocky.cv');
        assert.ok(url.pathname.startsWith(locale === 'en' ? '/en/post/' : '/post/'));
        links.add(reading.href);
      }
    }
    assert.equal(links.size, 4);
  });

  it('pairs each journal introduction with the same article in the other edition', () => {
    const readings = STUDIO_PROJECTS.find(project => project.id === LETTER_JOURNAL_ID)?.readings;
    assert.ok(readings);
    for (const kind of ['essay', 'guide']) {
      const en = readings.en.find(item => item.kind === kind);
      const zh = readings['zh-CN'].find(item => item.kind === kind);
      assert.ok(en && zh);
      assert.equal(en.href.replace('/en/post/', '/post/'), zh.href);
      assert.match(zh.introduction, /\p{Script=Han}/u);
      assert.match(en.introduction, /[a-z]+/i);
      assert.deepEqual([zh.minutes, en.minutes], kind === 'essay' ? [1, 1] : [4, 3]);
    }
  });

  it('lands the complete signature even when a frame skips the end of a phase', () => {
    assert.equal(getOpeningFrame(-5).phase, 'VOID');
    assert.equal(getOpeningFrame(0).displayProgress, 0);
    assert.equal(getOpeningFrame(890).phase, 'EMERGENCE');
    assert.equal(getOpeningFrame(1750).strokeProgress, 0);
    assert.equal(getOpeningFrame(3590).strokeProgress, 1);
    assert.equal(getOpeningFrame(2670).strokeProgress, 0.5);
    assert.equal(getOpeningFrame(3769).convergenceProgress, 0);
    assert.equal(getOpeningFrame(4000).convergenceProgress, 0.5);
    const arrival = getOpeningFrame(5150);
    assert.equal(arrival.phase, 'ARRIVAL');
    assert.equal(arrival.strokeProgress, 1);
    assert.equal(arrival.climaxProgress, 1);
    assert.equal(arrival.displayProgress, 100);
    assert.equal(getOpeningFrame(5350).phase, 'EXITING');
    assert.equal(getOpeningFrame(6599).phase, 'EXITING');
    assert.equal(getOpeningFrame(6600).phase, 'COMPLETE');
  });

  it('carries the last stroke to the drop, clearing the portrait dedication', () => {
    const wide = { x: 743, y: 439 };
    const rain = { x: 1020, y: 471 };
    assert.deepEqual(reflectionAt(wide, rain, -1), wide);
    assert.ok(reflectionAt(wide, rain, .5).y < wide.y);
    assert.deepEqual(reflectionAt(wide, rain, 1.2), rain);

    const mobile = { x: 355, y: 597 };
    const petal = { x: 119, y: 306 };
    for (let t = 0; t <= 1; t += .01) {
      const p = reflectionAt(mobile, petal, t);
      if (p.y >= 465 && p.y <= 515) assert.ok(p.x > 275);
      assert.ok(p.y >= petal.y && p.y <= mobile.y);
    }
    assert.deepEqual(reflectionAt(mobile, petal, 1), petal);
  });

  it('keeps the reflection outside the portrait title and above the landscape ink', () => {
    for (let i = 0; i <= 100; i++) {
      const p = reflectionAt({ x: 302, y: 647 }, { x: 132, y: 287 }, i / 100);
      if (p.y >= 483 && p.y <= 586) assert.ok(p.x > 303 && p.x < 390);
      const q = reflectionAt({ x: 525, y: 579 }, { x: 904, y: 474 }, i / 100);
      assert.ok(q.x >= 525 && q.x <= 904 && q.y <= 579);
    }
  });

  it('moves the boat smoothly between the engraved cues and waits for the ink', () => {
    assert.deepEqual(actMarkers, [getOpeningFrame(1750).crossing, getOpeningFrame(4230).crossing]);
    assert.equal(getOpeningFrame(0).crossing, 0);
    assert.ok(getOpeningFrame(2001).crossing > getOpeningFrame(2000).crossing);
    assert.equal(getOpeningFrame(3590).crossing, getOpeningFrame(3770).crossing);
    assert.equal(getOpeningFrame(5150).crossing, 100);
    assert.equal(getOpeningFrame(6500).crossing, 100);
  });

  it('keeps the dial counter monotonic and reserves 100% for the arrival', () => {
    let last = 0;
    for (let ms = 0; ms < 8500; ms += 13) {
      const frame = getOpeningFrame(ms);
      assert.ok(frame.displayProgress >= last && frame.displayProgress <= 100);
      assert.equal(frame.displayProgress === 100, ms >= 5150);
      assert.ok(frame.phaseProgress >= 0 && frame.phaseProgress <= 1);
      last = frame.displayProgress;
    }
  });
});

describe('P1 Performance Optimizations — Hero Parallax, ScrollSpy & Studio On-Demand Loop', () => {
  it('computes Hero day-to-night parallax metrics smoothly across scroll progression', () => {
    const atTop = computeHeroParallaxMetrics(0, 1000);
    assert.equal(atTop.bgParallaxY, 0);
    assert.equal(atTop.nebulaOffsetY, 0);
    assert.equal(atTop.textParallaxY, 0);
    assert.equal(atTop.dayToNightProgress, 0);
    assert.equal(atTop.heroOpacity, 1);
    assert.equal(atTop.heroScale, 1);
    assert.equal(atTop.sectionBackgroundColor, '#ebe8e1');

    const mid = computeHeroParallaxMetrics(425, 1000);
    assert.ok(Math.abs(mid.dayToNightProgress - 0.5) < 1e-6);
    assert.equal(mid.sectionBackgroundColor, '#06040f');
    assert.ok(mid.bgParallaxY > 0);
    assert.ok(mid.textParallaxY > 0);
    assert.ok(mid.heroOpacity < 1 && mid.heroOpacity > 0);

    const pastHero = computeHeroParallaxMetrics(2500, 1000);
    assert.equal(pastHero.dayToNightProgress, 1);
    assert.equal(pastHero.heroOpacity, 0);
    assert.equal(pastHero.heroScale, 0.94);
    assert.equal(pastHero.bottomGradientOpacity, 1);
  });

  it('shows the garden inscription only between Home and Studio', () => {
    for (const height of [568, 844, 900]) {
      const at = (phase: number) => computeHeroParallaxMetrics(phase * height * 0.85, height);
      assert.equal(at(0).inscriptionOpacity, 0);
      assert.equal(at(0.15).heroOpacity, 1);
      assert.equal(at(0.15).heroBlurPx, 0);
      assert.equal(at(0.35).inscriptionOpacity, 0);
      assert.ok(at(0.45).inscriptionOpacity > 0 && at(0.45).inscriptionOpacity < 1);
      assert.equal(at(0.6).inscriptionOpacity, 1);
      assert.equal(at(0.6).heroOpacity, 0);
      assert.equal(at(0.6).bottomGradientOpacity, 1);
      assert.ok(at(0.8).inscriptionOpacity > 0 && at(0.8).inscriptionOpacity < 1);
      assert.equal(at(0.95).inscriptionOpacity, 0);
      assert.equal(at(1.2).inscriptionOpacity, 0);
    }
    assert.equal(computeHeroParallaxMetrics(NaN, 0).inscriptionOpacity, 0);
  });

  it('sets the sun after the title clears and leaves the gallery unobstructed', () => {
    for (const height of [568, 844, 900, 1080]) {
      const frame = (phase: number) => computeHeroParallaxMetrics(phase * height * .85, height);
      assert.equal(frame(.25).heroOpacity, 1);
      assert.equal(frame(.25).heroBlurPx, 0);
      assert.equal(frame(.41).horizonOpacity, 0);
      assert.equal(frame(.6).heroOpacity, 0);
      assert.equal(frame(.6).horizonOpacity, 1);
      assert.ok(Math.abs(frame(.64).sunsetProgress - .5) < 1e-6);
      assert.equal(frame(.95).horizonOpacity, 0);
      let previous = 0;
      for (let i = -10; i <= 110; i++) {
        const { sunsetProgress, horizonOpacity } = frame(i / 100);
        assert.ok(sunsetProgress >= previous && sunsetProgress <= 1);
        assert.ok(horizonOpacity >= 0 && horizonOpacity <= 1);
        previous = sunsetProgress;
      }
      assert.equal(previous, 1);
    }
    assert.equal(computeHeroParallaxMetrics(NaN, 0).sunsetProgress, 0);
  });

  it('accepts exact chapter and footer destinations without adding a fifth chapter', () => {
    assert.deepEqual(chapters.map(item => chapterFromHash('#' + item.id)), ['home','studio','skills','contact']);
    assert.equal(chapterFromHash('#elsewhere'), 'elsewhere');
    for (const hash of ['', '#', '#missing', 'skills', '#skills-more', '#contact?x', '#elsewhere-more']) {
      assert.equal(chapterFromHash(hash), undefined);
    }
  });

  it('crosses the chapter line in either direction even within a single visibility threshold', () => {
    const sections = [
      { id: 'studio', top: 1000, bottom: 1800 },
      { id: 'skills', top: 1800, bottom: 2920 },
    ];
    function active(scrollY: number) {
      return resolveActiveSection({
        sectionIds: sections.map(section => section.id),
        snapshots: sections.map(section => sectionAtScroll(section, scrollY, 800)),
        viewportHeight: 800, documentHeight: 4000, scrollY,
      });
    }
    assert.deepEqual([1599,1601,1599].map(active), ['studio', 'skills', 'studio']);
    const hidden = sectionAtScroll({ id: 'home', top: 0, bottom: 0 }, 0, 800);
    assert.equal(hidden.isIntersecting, false);
    assert.equal(hidden.intersectionRatio, 0);
    assert.equal(sectionAtScroll(sections[0], 1600, 800).intersectionRatio, .25);
  });

  it('resolves active navigation section from snapshots and scroll boundaries', () => {
    const sectionIds = ['home', 'studio', 'skills', 'contact'] as const;
    const baseSnapshots = [
      { id: 'home', isIntersecting: false, intersectionRatio: 0, top: -900, bottom: 0 },
      { id: 'studio', isIntersecting: true, intersectionRatio: 0.65, top: 80, bottom: 880 },
      { id: 'skills', isIntersecting: true, intersectionRatio: 0.2, top: 880, bottom: 1800 },
      { id: 'contact', isIntersecting: false, intersectionRatio: 0, top: 1800, bottom: 2300 },
    ];

    assert.equal(
      resolveActiveSection({
        sectionIds,
        snapshots: baseSnapshots,
        scrollY: 0,
        viewportHeight: 900,
        documentHeight: 3200,
      }),
      'home'
    );

    assert.equal(
      resolveActiveSection({
        sectionIds,
        snapshots: baseSnapshots,
        scrollY: 950,
        viewportHeight: 900,
        documentHeight: 3200,
      }),
      'studio'
    );

    assert.equal(
      resolveActiveSection({
        sectionIds,
        snapshots: baseSnapshots,
        scrollY: 2290,
        viewportHeight: 900,
        documentHeight: 3200,
      }),
      'contact'
    );
  });

  it('pauses Studio loop when off-screen, tab-hidden, reduced-motion, or completely settled idle', () => {
    const activeInput = {
      isInViewport: true,
      isPageVisible: true,
      isReducedMotion: false,
      isIntroPlaying: false,
      currentPosition: -120,
      targetPosition: -120,
      speed: 0,
      transitionUntilMs: 0,
      nowMs: 5000,
    };

    // Completely idle -> loop stops (on-demand)
    assert.equal(shouldStudioLoopContinue(activeInput), false);

    // Holding still sleeps. A new pointer sample wakes the loop.
    assert.equal(
      shouldStudioLoopContinue({ ...activeInput, currentPosition: -120.02 }),
      false
    );
    assert.equal(
      shouldStudioLoopContinue({ ...activeInput, currentPosition: -125, speed: -5 }),
      true
    );
    assert.equal(
      shouldStudioLoopContinue({ ...activeInput, isIntroPlaying: true }),
      true
    );
    assert.equal(
      shouldStudioLoopContinue({ ...activeInput, transitionUntilMs: 5500 }),
      true
    );

    // Off-screen or tab hidden -> always paused immediately even if motion active
    assert.equal(
      shouldStudioLoopContinue({
        ...activeInput,
        isInViewport: false,
        speed: 400,
      }),
      false
    );
    assert.equal(
      shouldStudioLoopContinue({
        ...activeInput,
        isPageVisible: false,
        isIntroPlaying: true,
      }),
      false
    );
    assert.equal(
      shouldStudioLoopContinue({
        ...activeInput,
        isReducedMotion: true,
        isIntroPlaying: true,
      }),
      false
    );
  });

  it('computes cached Three.js mesh center X offset identically to getBoundingClientRect math', () => {
    const viewportWidth = 1440;
    const width = 320;
    const baseLeft = 200;
    const trackX = -150;
    const expected = (baseLeft + trackX) - viewportWidth / 2 + width / 2;
    assert.equal(
      computeMeshCenterOffsetX(baseLeft, trackX, width, viewportWidth),
      expected
    );
  });

  it('shows Studio dot strictly when Studio is active and adapts Navbar backdrop for light Hero vs dark cosmos', () => {
    assert.equal(shouldShowStudioActiveDot('studio', 'home'), false);
    assert.equal(shouldShowStudioActiveDot('studio', 'skills'), false);
    assert.equal(shouldShowStudioActiveDot('studio', 'studio'), true);
    assert.equal(shouldShowStudioActiveDot('home', 'home'), false);

    assert.deepEqual(
      computeNavbarBackdropState({ activeSection: 'home', scrollY: 0, viewportHeight: 900 }),
      { isLightHeroBackdrop: true, isScrolled: false }
    );
    assert.deepEqual(
      computeNavbarBackdropState({ activeSection: 'home', scrollY: 420, viewportHeight: 900 }),
      { isLightHeroBackdrop: false, isScrolled: true }
    );
    assert.deepEqual(
      computeNavbarBackdropState({ activeSection: 'skills', scrollY: 1800, viewportHeight: 900 }),
      { isLightHeroBackdrop: false, isScrolled: true }
    );
  });

  it('configures 4 sequential handwritten signature strokes and memoizes resolved skill icons', () => {
    assert.equal(FOOTER_SIGNATURE_STROKES.length, 4);
    for (let i = 1; i < FOOTER_SIGNATURE_STROKES.length; i++) {
      assert.ok(
        FOOTER_SIGNATURE_STROKES[i].delayMs > FOOTER_SIGNATURE_STROKES[i - 1].delayMs,
        'Stroke delays must be strictly sequential'
      );
    }
    const totalMs = getTotalSignatureDrawDurationMs();
    assert.ok(totalMs >= 2800 && totalMs <= 3400, `Unexpected signature duration ${totalMs}ms`);

    const first = resolveSkillIcon('react', 'React');
    const second = resolveSkillIcon('react', 'React');
    assert.equal(first, second, 'resolveSkillIcon should return cached object identity');
  });

  it('prevents Studio double-scroll by isolating trackpad horizontal swipes and Shift+Wheel from vertical wheel scroll', () => {
    // Normal vertical mouse wheel -> passthrough vertical page scroll, never horizontal pan
    assert.deepEqual(
      resolveStudioWheelIntent({ deltaX: 0, deltaY: 120, shiftKey: false }),
      { mode: 'vertical-passthrough', delta: 0, shouldPreventDefault: false }
    );
    assert.deepEqual(
      resolveStudioWheelIntent({ deltaX: 8, deltaY: 90, shiftKey: false }),
      { mode: 'vertical-passthrough', delta: 0, shouldPreventDefault: false }
    );

    // Shift + vertical mouse wheel -> horizontal Studio pan + preventDefault
    assert.deepEqual(
      resolveStudioWheelIntent({ deltaX: 0, deltaY: 120, shiftKey: true }),
      { mode: 'horizontal', delta: 120, shouldPreventDefault: true }
    );

    // Trackpad horizontal swipe -> horizontal Studio pan + preventDefault
    assert.deepEqual(
      resolveStudioWheelIntent({ deltaX: -64, deltaY: 6, shiftKey: false }),
      { mode: 'horizontal', delta: -64, shouldPreventDefault: true }
    );
  });

  it('locks mobile touch axis after deadzone and resolves accessible Studio keyboard navigation', () => {
    assert.equal(resolveStudioTouchAxis(2, 3), 'none');
    assert.equal(resolveStudioTouchAxis(24, 5), 'x');
    assert.equal(resolveStudioTouchAxis(5, 24), 'y');

    assert.deepEqual(
      resolveStudioKeyboardAction({ key: 'ArrowRight', currentActive: -1, projectCount: 5 }),
      { type: 'step-track', direction: 1 }
    );
    assert.deepEqual(
      resolveStudioKeyboardAction({ key: 'ArrowLeft', currentActive: -1, projectCount: 5 }),
      { type: 'step-track', direction: -1 }
    );
    assert.deepEqual(
      resolveStudioKeyboardAction({ key: 'Escape', currentActive: 2, projectCount: 5 }),
      { type: 'close-details' }
    );
    assert.deepEqual(
      resolveStudioKeyboardAction({ key: 'ArrowRight', currentActive: 2, projectCount: 5 }),
      { type: 'select-project', nextIndex: 3 }
    );

    const offsets = [0, 380, 760, 1140];
    assert.equal(computeNextStudioSnapTarget(offsets, 0, 1, 1200), -380);
    assert.equal(computeNextStudioSnapTarget(offsets, -380, 1, 1200), -760);
    assert.equal(computeNextStudioSnapTarget(offsets, -760, -1, 1200), -380);
    assert.equal(computeNextStudioSnapTarget(offsets, -380, -1, 1200), 0);
  });

  it('keeps carousel travel consistent at 30, 60 and 120 Hz', () => {
    const travel = (fps: number) => {
      let offset = 0;
      for (let i = 0; i < fps / 2; i++) offset = advanceStudioTrack(offset, -600, 1000 / fps);
      return offset;
    };
    assert.ok(Math.abs(travel(30) - travel(60)) < 1e-8);
    assert.ok(Math.abs(travel(120) - travel(60)) < 1e-8);
    assert.ok(Math.abs(travel(60) + 600) < 30);
    assert.equal(advanceStudioTrack(0, -600, -1), 0);
  });

  it('collapses desktop stops without losing the final group to subpixel rounding', () => {
    const stops = studioTrackStops([101, 526, 951, 1377, 1802], 851);
    assert.deepEqual(stops, [0, 425, 850]);
    assert.equal(nearestStudioStop(stops, -410), 1);
    assert.equal(nearestStudioStop(stops, -840), 2);
    assert.deepEqual(studioTrackStops([40, 280], -100), [0]);
    assert.deepEqual(studioTrackStops([], 0), [0]);
  });

  it('keeps the focused work visible across one, two and three column layouts', () => {
    assert.equal(studioPageForItem(2, 0, 5, 3), 0);
    assert.equal(studioPageForItem(3, 0, 5, 3), 1);
    assert.equal(studioPageForItem(0, 2, 5, 3), 0);
    assert.equal(studioPageForItem(4, 0, 5, 4), 3);
    assert.equal(studioPageForItem(4, 0, 5, 5), 4);
    assert.equal(studioPageForItem(1, 0, 2, 1), 0);
    const stops = studioTrackStops([22, 291, 560, 829, 1098], 1076);
    assert.equal(stops.length, 5);
    assert.equal(nearestStudioStop(stops, -1076), 4);
  });

  it('unifies mobile/tablet/desktop breakpoints with CSS md: (768px) and centralizes Studio WebGL gating', () => {
    assert.equal(isMobileViewportWidth(767), true);
    assert.equal(isMobileViewportWidth(768), false);
    assert.equal(classifyViewportWidth(390), 'mobile');
    assert.equal(classifyViewportWidth(767), 'mobile');
    assert.equal(classifyViewportWidth(768), 'tablet');
    assert.equal(classifyViewportWidth(1023), 'tablet');
    assert.equal(classifyViewportWidth(1024), 'desktop');

    assert.equal(
      computeStudioWebGLEligibility({ tier: 3, isMobile: false, fps: 60, prefersReducedMotion: false }),
      true
    );
    assert.equal(
      computeStudioWebGLEligibility({ tier: 3, isMobile: false, fps: 60, prefersReducedMotion: true }),
      false
    );
    assert.equal(
      computeStudioWebGLEligibility({ tier: 3, isMobile: true, fps: 60, prefersReducedMotion: false }),
      false
    );
    assert.equal(
      computeStudioWebGLEligibility({ tier: 1, isMobile: false, fps: 60, prefersReducedMotion: false }),
      false
    );
    assert.equal(
      computeStudioWebGLEligibility({ tier: 2, isMobile: false, fps: 24, prefersReducedMotion: false }),
      false
    );
  });

  it('computes Hero multi-plane pointer micro-parallax with opposite foreground/background planes and honors reduced motion', () => {
    const center = computeHeroMouseParallax({
      pointerX: 720,
      pointerY: 450,
      viewportWidth: 1440,
      viewportHeight: 900,
    });
    assert.deepEqual(center, {
      bgX: 0,
      bgY: 0,
      nebulaX: 0,
      nebulaY: 0,
      titleX: 0,
      titleY: 0,
      signatureX: 0,
      signatureY: 0,
      foregroundX: 0,
      foregroundY: 0,
    });

    const bottomRight = computeHeroMouseParallax({
      pointerX: 1440,
      pointerY: 900,
      viewportWidth: 1440,
      viewportHeight: 900,
    });
    assert.ok(bottomRight.bgX < 0 && bottomRight.bgY < 0);
    assert.ok(bottomRight.foregroundX < 0 && bottomRight.foregroundY < 0);
    assert.ok(bottomRight.titleX > 0 && bottomRight.titleY > 0);
    assert.ok(bottomRight.signatureX > bottomRight.titleX);
    assert.ok(bottomRight.nebulaX > bottomRight.signatureX);

    const reduced = computeHeroMouseParallax({
      pointerX: 1440,
      pointerY: 900,
      viewportWidth: 1440,
      viewportHeight: 900,
      prefersReducedMotion: true,
    });
    assert.deepEqual(reduced, center);
  });

  it('computes bounded magnetic CTA offset, proximity cutoff, internal cursor spotlight, and reduced-motion reset', () => {
    const far = computeMagneticCtaOffset({
      pointerX: 50,
      pointerY: 50,
      rectLeft: 500,
      rectTop: 600,
      rectWidth: 240,
      rectHeight: 48,
    });
    assert.equal(far.isNear, false);
    assert.equal(far.translateX, 0);
    assert.equal(far.translateY, 0);
    assert.equal(far.spotXPercent, 50);
    assert.equal(far.spotYPercent, 50);

    const rightEdgeHover = computeMagneticCtaOffset({
      pointerX: 730,
      pointerY: 624,
      rectLeft: 500,
      rectTop: 600,
      rectWidth: 240,
      rectHeight: 48,
    });
    assert.equal(rightEdgeHover.isNear, true);
    assert.ok(rightEdgeHover.translateX > 0 && rightEdgeHover.translateX <= 9);
    assert.equal(rightEdgeHover.translateY, 0);
    assert.ok(rightEdgeHover.innerX > 0 && rightEdgeHover.innerX < rightEdgeHover.translateX);
    assert.ok(rightEdgeHover.spotXPercent > 90 && rightEdgeHover.spotXPercent <= 100);
    assert.equal(rightEdgeHover.spotYPercent, 50);

    const reduced = computeMagneticCtaOffset({
      pointerX: 730,
      pointerY: 624,
      rectLeft: 500,
      rectTop: 600,
      rectWidth: 240,
      rectHeight: 48,
      prefersReducedMotion: true,
    });
    assert.equal(reduced.isNear, false);
    assert.equal(reduced.translateX, 0);
    assert.equal(reduced.translateY, 0);
  });

  it('computes full-page scroll progress, section micro-index themes, and shared sliding indicator metrics for Living Navbar', () => {
    assert.equal(
      computePageScrollProgress({ scrollY: 0, scrollHeight: 3600, viewportHeight: 900 }),
      0
    );
    assert.equal(
      computePageScrollProgress({ scrollY: 1350, scrollHeight: 3600, viewportHeight: 900 }),
      0.5
    );
    assert.equal(
      computePageScrollProgress({ scrollY: 2698, scrollHeight: 3600, viewportHeight: 900 }),
      1
    );
    assert.equal(
      computePageScrollProgress({ scrollY: -20, scrollHeight: 900, viewportHeight: 900 }),
      0
    );

    const studioTheme = resolveNavbarSectionTheme('studio', false);
    assert.equal(studioTheme.formattedBadge, '02 / STUDIO');
    const skillsTheme = resolveNavbarSectionTheme('skills', false);
    assert.equal(skillsTheme.formattedBadge, '03 / SKILLS');
    assert.notEqual(studioTheme.accentGradient, skillsTheme.accentGradient);
    const footerTheme = resolveNavbarSectionTheme('footer', false);
    assert.equal(footerTheme.formattedBadge, '04 / CONTACT');

    assert.deepEqual(
      computeSlidingIndicatorMetrics({ offsetLeft: 120, width: 84, insetPx: 4 }),
      { x: 124, width: 76 }
    );
    assert.deepEqual(
      computeSlidingIndicatorMetrics({ offsetLeft: -10, width: 4, insetPx: 4 }),
      { x: 0, width: 0 }
    );
  });

  it('configures 5-stage Footer signature ceremony timings and brand-colored platform link specs', () => {
    assert.ok(SIGNATURE_PEN_ARRIVAL_MS >= 300 && SIGNATURE_PEN_ARRIVAL_MS <= 600);
    assert.ok(SIGNATURE_FINISHING_SHEEN_MS >= 800 && SIGNATURE_FINISHING_SHEEN_MS <= 1300);

    const spotify = resolveFooterPlatformBrand('Spotify Sound');
    assert.equal(spotify.id, 'spotify');
    assert.ok(spotify.underlineGradient.includes('#10b981'));

    const instagram = resolveFooterPlatformBrand('Instagram');
    assert.equal(instagram.id, 'instagram');
    assert.ok(instagram.underlineGradient.includes('#f472b6'));
  });

  it('computes circular Back to Top scroll ring geometry and reverse collapse during return-to-Hero', () => {
    const empty = computeBackToTopRingMetrics({ progress: 0, isReturning: false });
    assert.equal(empty.progress, 0);
    assert.equal(empty.dashOffset, empty.circumference);
    assert.equal(empty.ringScale, 1);

    const fullAtFooter = computeBackToTopRingMetrics({
      progress: 1,
      isReturning: false,
      radius: BACK_TO_TOP_RING_RADIUS,
    });
    assert.equal(fullAtFooter.progress, 1);
    assert.equal(fullAtFooter.dashOffset, 0);
    assert.equal(fullAtFooter.ringScale, 1);
    assert.equal(fullAtFooter.ringOpacity, 1);

    const midReturn = computeBackToTopRingMetrics({ progress: 0.4, isReturning: true });
    assert.ok(midReturn.dashOffset > 0 && midReturn.dashOffset < midReturn.circumference);
    assert.ok(midReturn.ringScale < 1 && midReturn.ringScale >= 0.91);

    assert.equal(easeInOutQuart(0), 0);
    assert.equal(easeInOutQuart(0.5), 0.5);
    assert.equal(easeInOutQuart(1), 1);
    assert.ok(easeInOutQuart(0.25) < 0.25);
    assert.ok(easeInOutQuart(0.75) > 0.75);
  });
});


describe('Studio exhibition', () => {
  it('waits for the visible plate and only prepares one neighbour', () => {
    assert.equal(nextPrint(0, 5, false), undefined);
    assert.equal(nextPrint(0, 5, true), 1);
    assert.equal(nextPrint(4, 5, true), 0);
    assert.equal(nextPrint(0, 1, true), undefined);
    assert.equal(nextPrint(0, 5, true, undefined, true), undefined);
  });

  it('follows a deliberate pull or direct jump before the first plate settles', () => {
    assert.equal(nextPrint(0, 5, false, -1), 4);
    assert.equal(nextPrint(0, 5, true, 3), 3);
    assert.equal(nextPrint(4, 5, false, 5, true), 0);
    assert.equal(nextPrint(2, 5, false, 2), undefined);
  });

  it('keeps rapid arrow presses in order even across a full revolution', () => {
    let target = -350;
    for (let i = 2; i <= 7; i++) {
      target = galleryStep(target, 350, 1);
      assert.equal(target, -i * 350);
      assert.equal(galleryExposure(target, 350, 5).index, i % 5);
    }
    assert.equal(galleryStep(target, 350, -1), -2100);
    assert.equal(galleryStep(0, 350, -1), 350);
  });

  it('allows a slow preview, a fast throw, a reversal and a committed drag', () => {
    assert.equal(galleryRelease(0, 0, 110, .07), 0);
    assert.equal(galleryRelease(0, 0, 68, .8), 1);
    assert.equal(galleryRelease(0, 0, 68, -.8), 0);
    assert.equal(galleryRelease(0, 0, -68, -.8), -1);
    assert.equal(galleryRelease(0, 0, -15, -.8), 0);
    assert.equal(galleryRelease(0, 1, 260, .9), 1);
    assert.equal(galleryGlide(460, 460), 1);
  });

  it('shares one edge and one focus across the light, title and covers', () => {
    for (let x = -2100; x <= 2100; x++) {
      const view = galleryExposure(x, 350, 5);
      const poses = Array.from({ length: 5 }, (_, i) => galleryPose(i, x, 350, 5));
      assert.ok(poses[view.index].focus >= .5);
      assert.ok(Math.abs(poses.reduce((sum, p) => sum + p.focus, 0) - 1) < 1e-6);
      for (const p of poses) {
        if (!p.x || p.opacity === 0) continue;
        const edge = .5 + .682 * p.x / 350 + Math.sign(p.x) * p.scale * (p.cut - .5);
        assert.ok(Math.abs(edge - view.seam) < 1e-6);
      }
    }
    assert.equal(galleryExposure(-175, 350, 5).glow, 1);
    assert.equal(galleryExposure(-350, 350, 5).bearing, 72);
    assert.equal(galleryExposure(-1750, 350, 5).bearing, 360);
  });

  it('carries release speed into the first frame in either direction, without a turn or overshoot', () => {
    for (const direction of [-1, 1]) {
      const travel = direction * 220;
      const slope = releaseSlope(travel, -direction * .75, 400);
      assert.ok(Math.abs(galleryGlide(.01, 400, slope) * travel / .01 - direction * .75) < .001);
      assert.equal(releaseSlope(travel, direction, 400), 0);
      assert.equal(releaseSlope(travel, 0, 400), 0);
      assert.equal(releaseSlope(0, direction, 400), 0);
      for (const rate of [30, 60, 90, 120, 144]) {
        let last = 0;
        for (let frame = 0; frame <= rate; frame++) {
          const next = galleryGlide(frame * 1000 / rate, 400, releaseSlope(travel, -direction * 25, 400));
          assert.ok(next >= last && next <= 1);
          last = next;
        }
        assert.equal(last, 1);
      }
    }
  });

  it('eases deliberate changes to a stop without overshooting on late frames', () => {
    assert.equal(galleryGlide(-15), 0);
    assert.ok(galleryGlide(76) < .05);
    assert.equal(galleryGlide(380), .5);
    assert.ok(galleryGlide(684) > .95);
    assert.equal(galleryGlide(760), 1);
    assert.equal(galleryGlide(1400), 1);
  });

  it('centres one print and hides both neighbours at every stop across the seam', () => {
    const count = STUDIO_PROJECTS.length;
    for (const pitch of [252, 365, 430]) {
      for (let step = -count * 2; step <= count * 2; step++) {
        const view = STUDIO_PROJECTS.map((_, i) => galleryPose(i, -step * pitch, pitch, count));
        assert.equal(view.filter(p => p.opacity > 0).length, 1);
        const centre = view[galleryIndex(step, count)];
        assert.equal(centre.scale, 1);
        assert.equal(centre.opacity, 1);
        assert.equal(Math.abs(centre.x), 0);
        const left = view[galleryIndex(step - 1, count)];
        const right = view[galleryIndex(step + 1, count)];
        assert.ok(centre.cut < -.055);
        assert.ok(left.cut > 1.055 && right.cut > 1.055);
        assert.ok(left.x < 0 && right.x > 0);
        assert.equal(left.x, -right.x);
        assert.equal(left.scale, right.scale);
        assert.ok(left.scale < 1 && left.scale > .6);
      }
    }
  });

  it('leaves the focal plane gently in either direction, including across the wrap', () => {
    for (const step of [-5, 0, 5]) {
      for (const direction of [-1, 1]) {
        const near = galleryPose(0, step * 500 + direction * 5, 500, 5);
        assert.ok(near.scale > .9999 && near.scale < 1);
        assert.ok(Math.abs(near.x) < .02);
      }
    }
  });

  it('keeps the edges of the two reveals together at every drag position', () => {
    for (let offset = 1; offset < 480; offset++) {
      const a = galleryPose(0, -offset, 480, 5);
      const b = galleryPose(1, -offset, 480, 5);
      const boundary = (p: typeof a) => .682 * p.x / 480 + Math.sign(p.x) * p.scale * (p.cut - .5);
      assert.ok(Math.abs(boundary(a) - boundary(b)) < 1e-6);
    }
  });

  it('shares light at mid-drag and takes the short route to the next exhibit', () => {
    const first = galleryPose(0, 175, 350, 5);
    const last = galleryPose(4, 175, 350, 5);
    assert.equal(first.focus, .5);
    assert.equal(last.focus, first.focus);
    assert.equal(first.opacity, last.opacity);
    assert.ok(first.opacity >= .95 && first.opacity < 1);
    assert.ok(first.scale >= .92 && first.scale < 1);
    assert.ok(Math.abs(first.x - last.x) < 350 * .07);
    assert.equal(first.x, -last.x);
    assert.equal(galleryTarget(4, 0, 350, 5), 350);
    assert.equal(galleryTarget(0, -1400, 350, 5), -1750);
    assert.equal(galleryTarget(0, 0, 0, 0), 0);
    assert.equal(galleryIndex(-1, 5), 4);
  });

  it('shares only a known exhibit and its edition in both languages', () => {
    const source = 'https://example.com/portfolio/?draft=private&work=old&lang=zh#home';
    STUDIO_PROJECTS.forEach((project, i) => {
      for (const chinese of [true, false]) {
        const url = workAddress(source, project.id, chinese);
        assert.equal(url, 'https://example.com/portfolio/?lang=' + (chinese ? 'zh' : 'en') + '&work=' + project.id + '#studio');
        assert.equal(linkedWork(url, STUDIO_PROJECTS), i);
        assert.equal(linkedWork(url.replace('#studio', '#skills'), STUDIO_PROJECTS), -1);
      }
    });
    assert.equal(linkedWork(source.replace('#home', '#studio'), STUDIO_PROJECTS), -1);
    assert.equal(linkedWork('https://example.com/#studio', STUDIO_PROJECTS), -1);
  });

  it('pairs every paper object with its own bilingual note and a point inside the proof', () => {
    assert.deepEqual(Object.keys(plateStudies).sort(), STUDIO_PROJECTS.map(p => p.id).sort());
    for (const { id } of STUDIO_PROJECTS) {
      const study = plateStudies[id];
      assert.match(study.en, /[a-z]/);
      assert.match(study['zh-CN'], /[一-龥]/);
      assert.ok([study.x, study.y].every(v => v >= 12 && v <= 212));
      assert.ok(study.leader.endsWith('L' + study.x + ' ' + study.y));
    }
  });

  it('has bilingual captions, design decisions and outcomes for each work', () => {
    for (const project of STUDIO_PROJECTS) {
      const { object, introduction } = studioStories[project.id];
      assert.ok(introduction && object.alt);
      assert.ok(object.altZh && object.altZh !== object.alt);
      for (const lang of ['en', 'zh-CN'] as const) {
        const copy = studioStories[project.id][lang];
        assert.ok(copy.lead && copy.approach && copy.outcome && copy.caption);
      }
    }
  });
});

describe('Contact and postcard', () => {
  it('keeps the bilingual subject preview identical to the mail handoff, including after a topic change', () => {
    for (const locale of ['en', 'zh-CN'] as const) {
      for (const topic of [0, 1, 2, 50]) {
        for (const work of [undefined, '   ', 'Rocky Blog', 'A&B\r\n第二辑']) {
          const preview = draftSubject(locale, topic, work);
          assert.doesNotMatch(preview, /[\r\n]/);
          assert.equal(new URL(draftLink(locale, topic, 'My note', work)).searchParams.get('subject'), preview);
        }
      }
    }
  });

  it('restores the whole cleared postcard including a backward text selection', () => {
    const note = { topic: 0, reference: 'Rocky Blog', message: 'Hello + 你好' };
    const place: WritingPlace = { start: 1, end: 7, direction: 'backward', scrollTop: 26 };
    const empty = postcardDraft(note, { type: 'clear', place });
    assert.ok(!hasDraft(empty));
    assert.equal(empty.reference, undefined);
    assert.equal(empty.message, '');
    assert.deepEqual(empty.cleared?.place, place);
    assert.deepEqual(postcardDraft(empty, { type: 'undo' }), note);
    assert.ok(hasDraft({ topic: 1, message: '' }));
  });

  it('keeps a current draft on close but drops any undo copy on edit, close or page exit', () => {
    const note = { topic: 0, reference: 'Rocky Blog', message: 'Private note' };
    const empty = postcardDraft(note, { type: 'clear' });
    assert.deepEqual(postcardDraft(note, { type: 'close' }), note);
    assert.deepEqual(postcardDraft(note, { type: 'leave' }), blankNote);
    for (const type of ['close', 'leave'] as const) {
      const after = postcardDraft(empty, { type });
      assert.deepEqual(postcardDraft(after, { type: 'undo' }), blankNote);
    }
    for (const changes of [{ topic: 1 }, { reference: 'Another work' }, { message: 'New' }]) {
      const after = postcardDraft(empty, { type: 'edit', changes });
      assert.deepEqual(postcardDraft(after, { type: 'undo' }), { ...blankNote, ...changes });
    }
  });


  it('uses a single recipient and preserves line breaks and punctuation in both languages', () => {
    for (const locale of ['en', 'zh-CN'] as const) {
      letters[locale].topics.forEach((_, index) => {
        const note = '你好 + hello?\nR&D #42\r\n100% ☕';
        const url = new URL(draftLink(locale, index, note));
        assert.equal(url.protocol, 'mailto:');
        assert.equal(url.pathname, CONTACT_EMAIL);
        assert.equal(url.searchParams.get('subject'), letters[locale].subjects[index]);
        assert.equal(url.searchParams.get('body'), '你好 + hello?\r\nR&D #42\r\n100% ☕');
        assert.ok(!url.search.includes('+'));
        assert.equal(url.hash, '');
      });
    }
  });

  it('keeps pasted query parameters and header-like lines inside the body', () => {
    const url = new URL(draftLink('en', 0, 'hello&bcc=example\rCc: another\n?subject=new'));
    assert.deepEqual([...url.searchParams.keys()], ['subject', 'body']);
    assert.equal(url.searchParams.get('body'), 'hello&bcc=example\r\nCc: another\r\n?subject=new');
    const empty = new URL(draftLink('zh-CN', 2, '  '));
    assert.equal(empty.searchParams.has('body'), false);
    assert.doesNotThrow(() => draftLink('en', 1, '\uD83D'));
    assert.ok(draftLink('zh-CN', 0, '文'.repeat(NOTE_LIMIT)).length < 1900);
  });

  it('pairs ten distinct social destinations with the stars and labels account links separately', () => {
    const ids = socialGroups.flatMap(group => [...group.ids]);
    assert.deepEqual(socialGroups.map(group => group.ids.length), [5, 5]);
    assert.deepEqual([...ids].sort(), Object.keys(social).sort());
    assert.equal(new Set(ids.map(id => socialDestination(id).href)).size, ids.length);
    for (const id of ids) {
      const { profile, home } = social[id];
      const { href, isProfile } = socialDestination(id);
      assert.equal(new URL(href).protocol, 'https:');
      assert.equal(isProfile, href !== home);
      assert.equal(href, profile || home);
    }
    assert.equal(socialDestination('github').href, GITHUB_PROFILE);
  });

  it('links to the same GitHub account in the gallery and the colophon', () => {
    const profiles = STUDIO_PROJECTS.flatMap(work => work.links ?? []).filter(link => link.text === 'GitHub profile');
    assert.ok(profiles.length);
    assert.ok(profiles.every(({ link }) => link === GITHUB_PROFILE));
    assert.equal(resolveFooterPlatformBrand('GitHub').link, GITHUB_PROFILE);
    assert.equal(SITE_REPOSITORY, GITHUB_PROFILE + '/rocky-homepage-unfinished');
  });
});

describe('Reading editions', () => {
  it('opens in English unless the visitor explicitly chose Chinese', () => {
    assert.equal(resolveLanguage(null, null), 'en');
    assert.equal(resolveLanguage('', ''), 'en');
    assert.equal(resolveLanguage('unknown', 'invalid'), 'en');
    assert.equal(resolveLanguage(null, 'zh-CN'), 'zh-CN');
    assert.equal(resolveLanguage('xx', 'zh-CN'), 'zh-CN');
    assert.equal(resolveLanguage(null, 'en'), 'en');
  });
  it('lets shared links set the edition for this visit', () => {
    assert.equal(resolveLanguage('zh', 'en'), 'zh-CN');
    assert.equal(resolveLanguage('zh-CN', null), 'zh-CN');
    assert.equal(resolveLanguage('en', 'zh-CN'), 'en');
  });
  it('provides a bilingual deep link for each chapter without carrying tracking parameters', () => {
    for (const chapter of chapters) {
      assert.ok(chapter.cn && chapter.label && chapter.en && chapter.zh);
      for (const locale of ['en', 'zh-CN'] as const) {
        const url = new URL(readingHref(locale, chapter.id), 'https://example.com/?campaign=test#other');
        assert.equal(chapterFromHash(url.hash), chapter.id);
        assert.equal(resolveLanguage(url.searchParams.get('lang'), null), locale);
        assert.equal(url.searchParams.size, 1);
      }
    }
  });
});

it('adds the chosen exhibit to the subject only, with an unchanged plain-text note', () => {
  const note = 'Hello & 你好';
  for (const locale of ['en', 'zh-CN'] as const) {
    const regular = new URL(draftLink(locale, 1, note));
    assert.equal(regular.searchParams.get('subject'), letters[locale].subjects[1]);
    for (const { title } of STUDIO_PROJECTS) {
      const link = new URL(draftLink(locale, 1, note, title));
      assert.equal(link.searchParams.get('subject'), letters[locale].subjects[1] + ' · ' + title);
      assert.equal(link.searchParams.get('body'), note);
    }
  }
  const fields = new URL(draftLink('en', 2, note, 'Example\nBcc: name&cc=other')).searchParams;
  assert.deepEqual([...fields.keys()], ['subject', 'body']);
  assert.doesNotMatch(fields.get('subject')!, /[\r\n]/);
});

describe('Studio reading place', () => {
  const original = { end: 960, stops: [{ section: 'lead', top: 240 }, { section: 'story', top: 720 }] };
  const translation = { end: 500, stops: [{ section: 'lead', top: 180 }, { section: 'story', top: 420 }] };

  it('preserves a point inside the same passage across translations', () => {
    const place = rememberPlace(original, 480);
    assert.equal(restorePlace(original, place), 480);
    assert.equal(restorePlace(translation, place), 300);
  });

  it('keeps the start, the end and short spreads stable during reflow', () => {
    for (const [y, target] of [[-20, 0], [960, 500], [980, 500]]) {
      assert.equal(restorePlace(translation, rememberPlace(original, y)), target);
    }
    assert.equal(restorePlace({ end: 0, stops: [] }, rememberPlace(original, 750)), 0);
    assert.equal(restorePlace(translation, rememberPlace({ end: 0, stops: [] }, 0)), 0);
  });

  it('keeps an explicit jump when two headings land at the bottom of a tall viewport', () => {
    const essays = { section: 'lead', fraction: 0, total: 1 };
    assert.equal(restorePlace({ ...original, end: 100 }, essays), 100);
    assert.equal(restorePlace(translation, essays), 180);
  });

  it('handles columns sharing a line and falls back if a passage is missing', () => {
    const columns = { end: 960, stops: [...original.stops, { section: 'outcome', top: 720 }] };
    const place = rememberPlace(columns, 780);
    assert.equal(place.section, 'story');
    assert.equal(restorePlace(columns, place), 780);
    assert.equal(restorePlace({ end: 480, stops: [] }, place), 390);
  });
});
