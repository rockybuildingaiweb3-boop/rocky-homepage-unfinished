import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import React, { memo, useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { STUDIO_PROJECTS } from '../../data/studioProjects';
import { studioStories, studioThumbnail } from '../../data/studioStories';
import type { AtlasPath } from '../../features/skills/atlasPaths';
import type { ProjectVisit } from '../../features/skills/projectStack';
import { SkillSearch, type IndexPlace } from '../skills/SkillSearch';
import { SkillsAtmosphere } from '../skills/SkillsAtmosphere';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities';
import '../skills/observatory.css';
import '../skills/practice.css';

const featured = ['rocky-blog', 'quantum-vault', 'aether-protocol'].map(id =>
  STUDIO_PROJECTS.find(project => project.id === id)!);

type Catalogue = typeof import('./SkillCatalogue');
type OrbitStage = typeof import('../skills/LivingOrbitStage');

// Keep the section, its heading and the starfield mask mounted. The orbit's icon
// library is large, so only request the stage as the visitor approaches it.
function useOrbitStage(requested: boolean, reading: boolean) {
  const sectionRef = useRef<HTMLElement>(null);
  const [book, setBook] = useState<Catalogue | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [stage, setStage] = useState<OrbitStage | null>(null);
  const [nearby, setNearby] = useState(false);
  const [failed, setFailed] = useState(false);
  const load = nearby || requested;

  useEffect(() => {
    if (load || !sectionRef.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNearby(true);
    }, { rootMargin: '48px 0px' });
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [load]);

  useEffect(() => {
    if (!load || book || unavailable) return;
    let active = true;
    import('./SkillCatalogue').then(
      module => { if (active) React.startTransition(() => setBook(module)); },
      () => { if (active) setUnavailable(true); },
    );
    return () => { active = false; };
  }, [load, book, unavailable]);

  useEffect(() => {
    if (!book || failed || stage || reading) return;
    // Let an immediate index interaction claim the connection before the icon library.
    let active = true;
    const timer = window.setTimeout(() => {
      import('../skills/LivingOrbitStage').then(
        (module) => { if (active) React.startTransition(() => setStage(module)); },
        () => { if (active) setFailed(true); },
      );
    }, window.location.hash === '#skills' ? 400 : 0);
    return () => { active = false; window.clearTimeout(timer); };
  }, [book, failed, stage, reading]);

  return { sectionRef, book, unavailable, stage, failed };
}

interface SkillsProps {
  requested?: boolean;
  onReadWork?: (id: string, chinese: boolean) => void;
  visit?: ProjectVisit | null;
  onEndVisit?: () => void;
}

export const SkillsSection: React.FC<SkillsProps> = memo(({ requested = false, visit, onEndVisit, onReadWork }) => {
  const indexPlace = useRef<IndexPlace>({ query: '', collection: 'all' });
  const [indexOpen, setIndexOpen] = useState(false);
  const { sectionRef, book, unavailable, stage, failed } = useOrbitStage(requested || Boolean(visit) || indexOpen, indexOpen);
  const { prefersReducedMotion } = useDeviceCapabilities();
  const [active, setActive] = useState(false);
  const [language, setLanguage] = useReadingLanguage();
  const chinese = language === 'zh-CN';
  const setChinese = (enabled: boolean) => setLanguage(enabled ? 'zh-CN' : 'en');
  const [path, setPath] = useState<AtlasPath | null>(null);
  // A null id points back to the search sheet. A related entry can also
  // branch off a guided path, so keep the step's path alongside its id.
  const [trail, setTrail] = useState<{ id: string | null; path: AtlasPath | null }[]>([]);
  const [paused, setPaused] = useState(false);
  // On cold arrivals keep the original poster while the controls are loading.
  // A failed stage can still play the planet, independently of its logos.
  const still = paused || prefersReducedMotion || indexOpen || (!stage && !failed);
  const indexButton = useRef<HTMLButtonElement>(null);
  React.useLayoutEffect(() => {
    const curtain = document.getElementById('atlas-curtain');
    if (!curtain) return;
    const early = document.querySelector<HTMLInputElement>('#atlas-sheet[open] input');
    if (early) {
      indexPlace.current.query = early.value;
      setIndexOpen(true);
    } else if (curtain.contains(document.activeElement)) {
      indexButton.current?.focus({ preventScroll: true });
    }
    curtain.dispatchEvent(new Event('handoff'));
  }, []);
  const returnTarget = useRef<HTMLElement | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [focusedSkillId, setFocusedSkillId] = useState<string | null>(null);
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);

  const category = book?.SKILL_CATEGORIES.find(item => item.id === selectedCategoryId);
  const focus = !stage && focusedSkillId ? book?.SKILLS_DATA.find(skill => skill.id === focusedSkillId) : null;
  const practice = book?.PRACTICE.find(area => area.id === selectedCategoryId);
  const [entry, selectEntry] = useState(0);
  const showPractice = Boolean(practice && !focusedSkillId);
  const openWork = onReadWork && ((id: string) => onReadWork(id, chinese));

  useEffect(() => {
    if (!visit || !book) return;
    const skill = book?.SKILLS_DATA.find(item => item.id === visit.skillId);
    if (!skill) return;
    returnTarget.current = indexButton.current;
    setPath(null);
    setHoveredSkillId(null);
    setTrail([]);
    setChinese(visit.language === 'zh-CN');
    setSelectedCategoryId(null);
    setFocusedSkillId(skill.id);
  }, [visit, book]);

  const backToProject = visit && (
    <button type="button" autoFocus={failed && !focus} className="orbit-return" onClick={() => {
      returnTarget.current = null;
      setSelectedCategoryId(null);
      setHoveredSkillId(null);
      setFocusedSkillId(null);
      onEndVisit?.();
      visit.reopen();
    }}>{chinese ? '← 返回 ' : '← Back to '}{visit.title}</button>
  );

  const handleClearSkillFocus = useCallback(() => {
    setPath(null);
    setTrail([]);
    onEndVisit?.();
    setFocusedSkillId(null);
    setHoveredSkillId(null);
    const target = returnTarget.current;
    returnTarget.current = null;
    if (!target) return;
    requestAnimationFrame(() => {
      const fallback = sectionRef.current?.querySelector<HTMLButtonElement>('.orbit-rail [aria-pressed=true]');
      const valid = target.isConnected && target.tabIndex >= 0 && getComputedStyle(target).visibility === 'visible';
      const button = valid ? target : fallback;
      button?.focus({ preventScroll: true });
      if (button?.matches(':focus-visible')) button.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
  }, [sectionRef, onEndVisit]);

  useEffect(() => {
    if (!active || indexOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || document.querySelector(':modal')) return;
      if (event.key === '/' && !event.altKey && !event.ctrlKey && !event.metaKey && !event.repeat) {
        const target = event.target;
        if (target instanceof HTMLElement && (target.isContentEditable || target.matches('input, textarea, select'))) return;
        const button = indexButton.current;
        if (!button || button.disabled) return;
        const rect = button.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= innerHeight) return;
        event.preventDefault();
        button.focus({ preventScroll: true });
        setIndexOpen(true);
        return;
      }
      if (event.key !== 'Escape') return;
      if (focusedSkillId) handleClearSkillFocus();
      else if (selectedCategoryId) setSelectedCategoryId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active, indexOpen, focusedSkillId, selectedCategoryId, handleClearSkillFocus]);

  const handleSelectCategory = useCallback((categoryId: string | null) => {
    setPath(null);
    setTrail([]);
    returnTarget.current = null;
    onEndVisit?.();
    selectEntry(0);
    setSelectedCategoryId(categoryId);
    setFocusedSkillId(null);
    setHoveredSkillId(null);
  }, [onEndVisit]);

  const handleSelectSkill = useCallback((skillId: string) => {
    if (!book) return;
    const skill = book.SKILLS_DATA.find((s) => s.id === skillId);
    if (!skill) return;

    setPath(null);
    if (!returnTarget.current && document.activeElement instanceof HTMLButtonElement) {
      returnTarget.current = document.activeElement;
    }
    setHoveredSkillId(null);
    // If user is currently filtering by a specific category and clicks a cross-category
    // related technology, transition smoothly to that technology's category
    setSelectedCategoryId((prevCat) =>
      book.SKILL_CATEGORIES.some(c => c.id === prevCat) ? skill.categoryId : prevCat
    );
    setFocusedSkillId(skillId);
  }, [book]);

  const inspect = useCallback((id: string) => {
    if (focusedSkillId && !visit) {
      setTrail(previous => [...previous, { id: focusedSkillId, path }]);
    }
    handleSelectSkill(id);
  }, [focusedSkillId, path, visit, handleSelectSkill]);

  const previous = trail.at(-1);
  const parent = previous?.id && book?.SKILLS_DATA.find(item => item.id === previous.id);
  const back = previous && (
    <button type="button" className="orbit-return" onClick={() => {
      if (previous.id) {
        setTrail(items => items.slice(0, -1));
        handleSelectSkill(previous.id);
        setPath(previous.path);
      } else {
        indexPlace.current.resume = focusedSkillId ?? undefined;
        setIndexOpen(true);
      }
    }}>← {path && !previous.path ? (chinese ? '退出路线' : 'Leave path')
      : parent ? (chinese ? parent.note?.label ?? parent.name : parent.name)
      : (chinese ? '返回搜索结果' : 'Back to results')}</button>
  );

  function follow(route: AtlasPath, index: number) {
    const id = route.steps[index];
    if (!id) return handleClearSkillFocus();
    handleSelectSkill(id);
    setPath(route);
  }

  const handleHoverSkill = useCallback((id: string) => {
    setHoveredSkillId(id);
  }, []);

  const handleLeaveSkill = useCallback(() => {
    setHoveredSkillId(null);
  }, []);

  const effectiveSkillId = focusedSkillId || hoveredSkillId;

  // Compute active brand color for subtle planetary atmosphere resonance
  const activeBrandColor = useMemo(() => {
    if (effectiveSkillId) {
      const activeSkill = book?.SKILLS_DATA.find((s) => s.id === effectiveSkillId);
      if (activeSkill?.brandColor) return activeSkill.brandColor;
    }
    return '#7042F8';
  }, [effectiveSkillId, book]);

  const interactionLevel: 1 | 2 | 3 = focusedSkillId
    ? 3
    : selectedCategoryId
    ? 2
    : 1;

  return (
    <section
      ref={sectionRef}
      id="skills" tabIndex={-1}
      className="relative flex flex-col items-center justify-center w-full z-10 overflow-clip"
      lang={language} aria-label={chinese ? '专业技能与实践' : 'Skills and practice'}
      data-practice={showPractice}
      data-index-filter={Boolean(category)}
      data-paused={still || !active}
      data-focused={Boolean(focusedSkillId)}
    >
      {/* ─── 1. CELESTIAL PLANET ATMOSPHERE (PRESERVED VISUAL ANCHOR) ─── */}
      <SkillsAtmosphere
        onActive={setActive}
        paused={still}
        activeBrandColor={activeBrandColor}
        isHovered={Boolean(effectiveSkillId)}
        interactionLevel={interactionLevel}
      />

      <header className="orbit-heading">
        <div lang={language}>
          <p>03 <span aria-hidden="true" /> {chinese ? '能力档案' : 'Profile'}</p>
          <h2>{chinese ? <>专业<em>技能</em></> : <>Skills <em>&amp; practice</em></>}</h2>
        </div>
        <div className="orbit-actions">
          <button className="profile-locale" type="button" aria-label={chinese ? 'Read in English' : '切换为中文'}
            onClick={() => setChinese(!chinese)}>{chinese ? 'EN' : '中文'}</button>
          <button type="button" ref={indexButton} disabled={unavailable} className="orbit-browse"
            aria-haspopup="dialog" aria-keyshortcuts="/" aria-label={chinese ? '搜索技能索引' : 'Search technology index'}
            onClick={() => setIndexOpen(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
            </svg>
            <span>{chinese ? '搜索技能' : 'Skill index'}</span>
            <kbd aria-hidden="true">/</kbd>
          </button>
          {!prefersReducedMotion && (
            <button type="button" className="orbit-round" onClick={() => setPaused(prev => !prev)}
              aria-label={chinese ? (paused ? '恢复星图转动' : '暂停星图转动') : paused ? 'Resume orbital motion' : 'Pause orbital motion'}
              title={chinese ? (paused ? '恢复转动' : '暂停转动') : paused ? 'Resume motion' : 'Pause motion'}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d={paused ? 'M6 3 16 10 6 17Z' : 'M7 4V16 M13 4V16'} />
              </svg>
            </button>
          )}
        </div>
      </header>

      {indexOpen && (
        <SkillSearch place={indexPlace} source={book?.indexSource} unavailable={unavailable}
          useChinese={chinese} Logo={stage?.TechLogo}
          onFollow={route => {
            setIndexOpen(false);
            handleSelectCategory(null);
            returnTarget.current = indexButton.current;
            follow(route, 0);
          }}
          onPractice={(id, i, zh) => {
            setIndexOpen(false);
            handleSelectCategory(id);
            selectEntry(i);
            if (zh) setChinese(true);
          }}
          onFilter={id => {
            setIndexOpen(false);
            handleSelectCategory(id);
          }}
          onClose={() => {
            setIndexOpen(false);
            requestAnimationFrame(() => {
              const target = unavailable
                ? sectionRef.current?.querySelector<HTMLButtonElement>('.orbit-arrival button')
                : indexButton.current;
              if (!document.querySelector(':modal')) target?.focus({ preventScroll: true });
            });
          }}
          onSelect={(id, useChinese) => {
            const skill = book?.SKILLS_DATA.find(s => s.id === id);
            if (!skill) return;
            returnTarget.current = indexButton.current;
            if (useChinese) setChinese(true);
            setIndexOpen(false);
            setSelectedCategoryId(null);
            setTrail([{ id: null, path: null }]);
            onEndVisit?.();
            handleSelectSkill(id);
          }} />
      )}
      {!book ? (
        <>
          <div className="orbit-rail orbit-reserve" aria-hidden="true" />
          <div className="orbit-exhibit">
            <div className="orbit-placeholder">
              <div className="orbit-arrival">
                <p role="status">{unavailable
                  ? (chinese ? '技能索引未能载入。' : 'The skill index is unavailable.')
                  : (chinese ? '正在展开技能星图' : 'Charting the orbit')}</p>
                {unavailable && <button type="button" onClick={() => window.location.reload()}>
                  {chinese ? '重新加载' : 'Reload page'}
                </button>}
                {backToProject}
              </div>
            </div>
            <div className="orbit-caption" />
          </div>
        </>
      ) : (
        <>
          <book.OrbitNavigation chinese={chinese} selected={selectedCategoryId} onSelect={handleSelectCategory} reduced={prefersReducedMotion} />

          <div className="orbit-exhibit">
            <book.AtlasReader.Provider value={{ chinese, changeLanguage: setChinese, path, openWork, back,
              join: visit ? undefined : route => {
                setTrail(items => [...items, { id: focusedSkillId, path: null }]);
                setPath(route);
              },
              go: i => path && follow(path, i) }}>
              {practice && showPractice ? (
                <book.PracticeSpread key={practice.id} area={practice} entry={entry} Logo={stage?.TechLogo}
                  selectEntry={selectEntry} selectSkill={handleSelectSkill} />
              ) : stage ? (
                <stage.LivingOrbitStage
                  backToProject={backToProject}
                  isMotionPaused={still || !active}
                  selectedCategoryId={category?.id ?? null}
                  focusedSkillId={focusedSkillId}
                  hoveredSkillId={hoveredSkillId}
                  onSelectSkill={inspect}
                  onClearSkillFocus={handleClearSkillFocus}
                  onHoverSkill={handleHoverSkill}
                  onLeaveSkill={handleLeaveSkill}
                />
              ) : (
                <div className="orbit-placeholder">
                  {focus ? (
                    <div key={focus.id} className="orbit-insight" role="region" aria-labelledby="orbit-name">
                      <header>
                        {backToProject ?? back ?? <span>{chinese ? '技能索引' : 'Skill index'}</span>}
                        <button type="button" className="orbit-round" autoFocus={!indexOpen} onClick={handleClearSkillFocus}
                          aria-label={chinese ? '关闭技能说明' : 'Close technology insight'}>×</button>
                      </header>
                      <h3 id="orbit-name">{chinese ? focus.note?.label ?? focus.name : focus.name}</h3>
                      <p id="orbit-description">{chinese ? focus.note?.zh ?? focus.insightZh ?? focus.insight : focus.insight}</p>
                      {!visit && !path && <book.WorkReference skill={focus.id} />}
                      <book.PathBookmark id={focus.id} />
                    </div>
                  ) : category ? (
                    <div className="orbit-catalogue">
                      {book.SKILLS_DATA.filter(skill => skill.categoryId === category.id).map(skill => (
                        <button type="button" key={skill.id} onClick={() => handleSelectSkill(skill.id)}>
                          {chinese && skill.note ? skill.note.label : skill.name}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="orbit-arrival">
                      <p role="status">{failed
                        ? (chinese ? '星图未能载入，仍可查阅索引。' : 'Orbit unavailable. The index is ready.')
                        : (chinese ? '正在展开技能星图' : 'Charting the orbit')}</p>
                      <button type="button" onClick={() => {
                        indexButton.current?.focus({ preventScroll: true });
                        setIndexOpen(true);
                      }}>
                        {chinese ? '翻阅技能索引' : 'Explore the index'} <span aria-hidden="true">↗</span>
                      </button>
                      {failed && <button type="button" onClick={() => window.location.reload()}>
                        {chinese ? '重新加载' : 'Reload page'}
                      </button>}
                    </div>
                  )}
                </div>
              )}
            </book.AtlasReader.Provider>
            <div className="orbit-caption">
              {practice ? (
                <>
                  <button type="button" onClick={() => focusedSkillId ? handleClearSkillFocus() : handleSelectCategory(null)}>
                    ← {chinese ? (focusedSkillId ? practice.cn : '返回星图') : (focusedSkillId ? practice.label : 'Back to orbit')}
                  </button>
                  {!focusedSkillId && <button type="button"
                    onClick={() => handleSelectCategory(book.PRACTICE[(book.PRACTICE.indexOf(practice)+1)%book.PRACTICE.length].id)}>
                    {chinese ? '下一项' : 'Next discipline'} →
                  </button>}
                </>
              ) : category ? (
                <>
                  <span>{chinese ? category.zh : category.title}</span>
                  <span>{chinese ? category.subtitleZh : category.subtitle}</span>
                  <button type="button" onClick={() => handleSelectCategory(null)}>← {chinese ? '总览' : 'Overview'}</button>
                </>
              ) : failed ? (
                <span>{chinese ? '按专业方向浏览' : 'Browse by discipline'}</span>
              ) : (
                <nav className="work-trail" aria-label={chinese ? '代表作品' : 'Selected work'} hidden={Boolean(focusedSkillId)}>
                  <span>{chinese ? '代表作品' : 'Selected work'}</span>
                  {featured.map(work => (
                    <button key={work.id} type="button" onClick={() => openWork?.(work.id)}>
                      <img loading="lazy" fetchPriority="low" width="54" height="54" alt="" src={studioThumbnail(studioStories[work.id].object)}
                        onError={event => { if (event.currentTarget.src.includes('/thumbs/')) event.currentTarget.src = studioStories[work.id].object.src; }} />
                      {work.title}
                    </button>
                  ))}
                </nav>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
});

SkillsSection.displayName = 'SkillsSection';

export default SkillsSection;
