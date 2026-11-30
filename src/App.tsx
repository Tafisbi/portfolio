import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Download,
  FileText,
  Mail,
  Play,
  Phone,
  X,
} from 'lucide-react';
import {
  buildMailtoPayload,
  HireMeModal,
  triggerMailto,
} from './components/HireMeModal';
import { ResumeModal } from './components/ResumeModal';
import { StorySection } from './components/StorySection';
import { WebGLPortraitHero } from './components/WebGLPortraitHero';
import { WorkDetailModal } from './components/WorkDetailModal';
import {
  CONTACT_NEED_OPTIONS,
  DISCIPLINES,
  PROFILE,
  SELECTED_WORKS,
  TIMELINE_BUDGET_OPTIONS,
  type SelectedWork,
} from './data/portfolioItems';

const PAGE_LABELS = ['ME', 'WORK', 'STORY', 'CRAFT', 'ABOUT'] as const;
const TOTAL_PAGES = PAGE_LABELS.length;

interface SkillTrackConfig {
  code: string;
  discipline: SelectedWork['discipline'];
  subtitle: string;
  direction: 'left' | 'right';
  durationSec: number;
}

const SKILL_TRACKS: SkillTrackConfig[] = [
  {
    code: '01',
    discipline: 'Graphic Design',
    subtitle: 'Posters, Event Identities & Role Cards',
    direction: 'left',
    durationSec: 36,
  },
  {
    code: '02',
    discipline: 'Video Editing',
    subtitle: 'DaVinci Resolve Cuts, Reels & Pacing',
    direction: 'right',
    durationSec: 30,
  },
  {
    code: '03',
    discipline: 'Linux & Systems',
    subtitle: 'Ubuntu 26.04, AdGuard, Jellyfin & 500K+ Ops',
    direction: 'left',
    durationSec: 44,
  },
  {
    code: '04',
    discipline: 'Applied Math',
    subtitle: 'University of Dhaka · Modeling & Visual Logic',
    direction: 'right',
    durationSec: 36,
  },
];

export function App() {
  const [activePage, setActivePage] = useState(0);
  const [hireModalOpen, setHireModalOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedWork, setSelectedWork] = useState<SelectedWork | null>(null);

  // Inline Hire Me composer state on the About & Hire page
  const [inlineNeed, setInlineNeed] = useState<string>(
    CONTACT_NEED_OPTIONS[0].label
  );
  const [inlineName, setInlineName] = useState('');
  const [inlineEmail, setInlineEmail] = useState('');
  const [inlineMessage, setInlineMessage] = useState('');
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [inlineMailto, setInlineMailto] = useState<string | null>(null);

  const pageScrollRefs = useRef<Array<HTMLDivElement | null>>([
    null,
    null,
    null,
    null,
    null,
  ]);
  const storyScrollRef = useRef<HTMLDivElement | null>(null);
  const skillSectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const activePageRef = useRef(activePage);
  activePageRef.current = activePage;

  const lockUntilRef = useRef(0);
  const wheelDeltaAccRef = useRef(0);
  const wheelResetTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const anyModalOpen = Boolean(
    selectedWork || hireModalOpen || resumeOpen || mobileMenuOpen
  );

  const goToPage = useCallback((nextIndex: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_PAGES - 1, nextIndex));
    setMobileMenuOpen(false);
    if (clamped === activePageRef.current) return;

    lockUntilRef.current = performance.now() + 680;
    wheelDeltaAccRef.current = 0;

    const targetScroller =
      clamped === 2
        ? storyScrollRef.current
        : pageScrollRefs.current[clamped];
    if (targetScroller && clamped > activePageRef.current) {
      targetScroller.scrollTop = 0;
    }

    setActivePage(clamped);
  }, []);

  const scrollToSkillSection = (discipline: string) => {
    const target = skillSectionRefs.current[discipline];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleInlineSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (inlineName.trim().length < 2) {
      setInlineError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inlineEmail.trim())) {
      setInlineError('Please enter a valid reply email.');
      return;
    }
    if (inlineMessage.trim().length < 6) {
      setInlineError('Please write a short message.');
      return;
    }
    setInlineError(null);
    const { url } = buildMailtoPayload({
      need: inlineNeed,
      name: inlineName,
      company: '',
      email: inlineEmail,
      timeline: TIMELINE_BUDGET_OPTIONS[0],
      details: inlineMessage,
    });
    setInlineMailto(url);
    triggerMailto(url);
  };

  // Close mobile menu on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  // Wheel, touch swipe, and keyboard page transitions
  useEffect(() => {
    const getScrollerForPage = (idx: number) =>
      idx === 2 ? storyScrollRef.current : pageScrollRefs.current[idx];

    const onWheel = (e: WheelEvent) => {
      if (anyModalOpen) return;

      const now = performance.now();
      const pageIdx = activePageRef.current;
      const scroller = getScrollerForPage(pageIdx);

      if (scroller) {
        const atTop = scroller.scrollTop <= 2;
        const atBottom =
          scroller.scrollTop + scroller.clientHeight >=
          scroller.scrollHeight - 4;

        if (e.deltaY > 0 && !atBottom) {
          wheelDeltaAccRef.current = 0;
          return;
        }
        if (e.deltaY < 0 && !atTop) {
          wheelDeltaAccRef.current = 0;
          return;
        }
      }

      e.preventDefault();
      if (now < lockUntilRef.current) return;

      wheelDeltaAccRef.current += e.deltaY;
      if (wheelResetTimerRef.current) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelDeltaAccRef.current = 0;
      }, 160);

      if (wheelDeltaAccRef.current > 28) {
        goToPage(pageIdx + 1);
      } else if (wheelDeltaAccRef.current < -28) {
        goToPage(pageIdx - 1);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (anyModalOpen) return;
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (anyModalOpen || touchStartYRef.current === null) return;
      const endY = e.changedTouches[0]?.clientY;
      if (endY === undefined) return;

      const delta = touchStartYRef.current - endY;
      touchStartYRef.current = null;
      if (Math.abs(delta) < 42 || performance.now() < lockUntilRef.current) {
        return;
      }

      const pageIdx = activePageRef.current;
      const scroller = getScrollerForPage(pageIdx);
      if (scroller) {
        const atTop = scroller.scrollTop <= 2;
        const atBottom =
          scroller.scrollTop + scroller.clientHeight >=
          scroller.scrollHeight - 4;
        if (delta > 0 && !atBottom) return;
        if (delta < 0 && !atTop) return;
      }

      if (delta > 0) goToPage(pageIdx + 1);
      else goToPage(pageIdx - 1);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        const pageIdx = activePageRef.current;
        const scroller = getScrollerForPage(pageIdx);
        if (
          scroller &&
          scroller.scrollTop + scroller.clientHeight <
            scroller.scrollHeight - 4
        ) {
          return;
        }
        e.preventDefault();
        goToPage(pageIdx + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        const pageIdx = activePageRef.current;
        const scroller = getScrollerForPage(pageIdx);
        if (scroller && scroller.scrollTop > 2) {
          return;
        }
        e.preventDefault();
        goToPage(pageIdx - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToPage(0);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [anyModalOpen, goToPage]);

  const worksBySkill = useMemo(() => {
    return SKILL_TRACKS.map((track) => {
      const items = SELECTED_WORKS.filter(
        (w) => w.discipline === track.discipline
      );
      const repeatCount = items.length <= 2 ? 4 : 3;
      const halfTrack: SelectedWork[] = [];
      for (let i = 0; i < repeatCount; i++) {
        halfTrack.push(...items);
      }
      return {
        ...track,
        items,
        loopItems: [...halfTrack, ...halfTrack],
      };
    });
  }, []);

  const handleSelectAdjacent = (dir: -1 | 1) => {
    if (!selectedWork || SELECTED_WORKS.length === 0) return;
    const currentIdx = SELECTED_WORKS.findIndex(
      (w) => w.id === selectedWork.id
    );
    const nextIdx =
      currentIdx === -1
        ? 0
        : (currentIdx + dir + SELECTED_WORKS.length) % SELECTED_WORKS.length;
    setSelectedWork(SELECTED_WORKS[nextIdx]);
  };

  const getPageDeckStyle = (pageIndex: number): React.CSSProperties => {
    const isPast = pageIndex < activePage;
    const isCurrent = pageIndex === activePage;

    let transform = 'translate3d(0, 100%, 0) scale(0.97)';
    let opacity = 0.96;

    if (isCurrent) {
      transform = 'translate3d(0, 0, 0) scale(1)';
      opacity = 1;
    } else if (isPast) {
      const depth = activePage - pageIndex;
      const scale = Math.max(0.82, 1 - depth * 0.07);
      const yOffset = -depth * 24;
      transform = `translate3d(0, ${yOffset}px, 0) scale(${scale})`;
      opacity = Math.max(0, 0.34 - (depth - 1) * 0.18);
    }

    return {
      zIndex: 10 + pageIndex * 10,
      transform,
      opacity,
      pointerEvents: isCurrent ? 'auto' : 'none',
      transition:
        'transform 760ms cubic-bezier(0.19, 1, 0.22, 1), opacity 620ms cubic-bezier(0.22, 1, 0.36, 1)',
    };
  };

  return (
    <div className="relative h-svh w-full overflow-hidden bg-black text-[#F4F2ED]">
      {/* Persistent Single-Row Header on Pages 1–4 */}
      <header
        className={`fixed inset-x-0 top-0 z-[60] border-b border-[#1D1D1D] bg-black/90 px-3.5 py-3 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-5 md:px-10 md:py-3.5 ${
          activePage > 0
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-full opacity-0'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => goToPage(0)}
            className="font-mono-tech flex shrink-0 cursor-pointer items-center gap-2 text-[10px] tracking-[0.11em] whitespace-nowrap uppercase sm:gap-2.5 sm:text-[11px] sm:tracking-[0.14em]"
          >
            <span className="inline-block h-2 w-2 shrink-0 bg-[#F4F2ED]" />
            <span className="font-medium text-[#F4F2ED]">TAFHIMUL ISLAM</span>
          </button>

          <nav className="font-mono-tech flex items-center gap-1.5 text-[10px] tracking-[0.11em] whitespace-nowrap uppercase sm:gap-4 sm:text-[11px] sm:tracking-[0.14em] md:gap-6">
            <button
              type="button"
              onClick={() => goToPage(1)}
              className={`hidden cursor-pointer transition-colors sm:inline ${
                activePage === 1
                  ? 'text-white underline underline-offset-8'
                  : 'text-[#9A9790] hover:text-white'
              }`}
            >
              WORK
            </button>
            <button
              type="button"
              onClick={() => goToPage(2)}
              className={`hidden cursor-pointer transition-colors sm:inline ${
                activePage === 2
                  ? 'text-white underline underline-offset-8'
                  : 'text-[#9A9790] hover:text-white'
              }`}
            >
              STORY
            </button>
            <button
              type="button"
              onClick={() => goToPage(3)}
              className={`hidden cursor-pointer transition-colors md:inline ${
                activePage === 3
                  ? 'text-white underline underline-offset-8'
                  : 'text-[#9A9790] hover:text-white'
              }`}
            >
              CRAFT
            </button>
            <button
              type="button"
              onClick={() => goToPage(4)}
              className={`hidden cursor-pointer transition-colors sm:inline ${
                activePage === 4
                  ? 'text-white underline underline-offset-8'
                  : 'text-[#9A9790] hover:text-white'
              }`}
            >
              ABOUT
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="cursor-pointer border border-[#3E3E3E] px-2 py-1 text-[9.5px] text-[#E2DFD7] transition-colors hover:border-[#F4F2ED] hover:text-white sm:hidden"
            >
              MENU
            </button>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="cursor-pointer border border-[#3E3E3E] px-2 py-1 text-[9.5px] text-[#E2DFD7] transition-colors hover:border-[#F4F2ED] hover:text-white sm:px-2.5 sm:text-[10px]"
            >
              CV
            </button>
            <button
              type="button"
              onClick={() => setHireModalOpen(true)}
              className="cursor-pointer bg-[#F4F2ED] px-2.5 py-1 text-[9.5px] font-medium tracking-[0.11em] whitespace-nowrap text-black transition-transform hover:scale-[1.02] sm:px-3 sm:py-1.5 sm:text-[10px] sm:tracking-[0.14em]"
            >
              HIRE ME &#8599;
            </button>
          </nav>
        </div>
      </header>

      {/* Mobile Pages Menu Sheet (gives <640px users 1-tap access to all 5 pages) */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile page navigation"
          className="fixed inset-0 z-[75] flex flex-col justify-between bg-black/95 p-6 backdrop-blur-md sm:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="flex items-center justify-between border-b border-[#222222] pb-4"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[#A4A19A] uppercase">
              NAVIGATION
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="border border-[#333333] p-2 text-[#F4F2ED]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav
            className="my-auto flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            {PAGE_LABELS.map((label, idx) => {
              const current = idx === activePage;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => goToPage(idx)}
                  className={`flex items-baseline justify-between border px-4 py-4 text-left transition-colors ${
                    current
                      ? 'border-[#F4F2ED] bg-[#0F0F0F] text-white'
                      : 'border-[#222222] text-[#A4A19A]'
                  }`}
                >
                  <span className="font-bodoni text-3xl font-bold">
                    {label}
                  </span>
                  <span className="font-mono-tech text-xs text-[#9A9790]">
                    0{idx + 1}
                  </span>
                </button>
              );
            })}
          </nav>

          <div
            className="flex gap-3 border-t border-[#222222] pt-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setResumeOpen(true);
              }}
              className="font-mono-tech flex-1 border border-[#3E3E3E] py-3 text-xs tracking-[0.14em] text-[#F4F2ED] uppercase"
            >
              VIEW CV
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setHireModalOpen(true);
              }}
              className="font-mono-tech flex-1 bg-[#F4F2ED] py-3 text-xs font-medium tracking-[0.14em] text-black uppercase"
            >
              HIRE ME &#8599;
            </button>
          </div>
        </div>
      )}

      {/* Right-Edge Editorial Page Indicator Rail (01–05) */}
      <aside
        aria-label="Page navigation"
        className="fixed top-1/2 right-4 z-[60] hidden -translate-y-1/2 flex-col items-end gap-3 md:right-6 md:flex"
      >
        {PAGE_LABELS.map((label, idx) => {
          const isCurrent = idx === activePage;
          return (
            <button
              key={label}
              type="button"
              onClick={() => goToPage(idx)}
              className="group flex cursor-pointer items-center gap-2.5 py-0.5"
              aria-label={`Jump to ${label}`}
              aria-current={isCurrent ? 'page' : undefined}
            >
              <span
                className={`font-mono-tech text-[9.5px] tracking-[0.16em] uppercase transition-all ${
                  isCurrent
                    ? 'translate-x-0 text-[#F4F2ED] opacity-100'
                    : 'translate-x-1 text-[#9A9790] opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                }`}
              >
                0{idx + 1} {label}
              </span>
              <span
                className={`block transition-all duration-300 ${
                  isCurrent
                    ? 'h-5 w-[3px] bg-[#F4F2ED]'
                    : 'h-2.5 w-[2px] bg-[#525252] group-hover:h-4 group-hover:bg-[#B8B5AE]'
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* PAGE 0: HERO (WebGL2 Fluid Portrait + Giant Bodoni Wordmark) */}
      <div
        inert={activePage !== 0 ? true : undefined}
        className="fixed inset-0 h-svh w-full overflow-hidden bg-black will-change-transform"
        style={getPageDeckStyle(0)}
      >
        <WebGLPortraitHero
          onOpenProjectModal={() => setHireModalOpen(true)}
          onOpenResumeModal={() => setResumeOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigatePage={goToPage}
          isActive={activePage === 0}
        />
      </div>

      {/* PAGE 1: WORK — MOVING SKILL CARD TRACKS */}
      <section
        id="work"
        inert={activePage !== 1 ? true : undefined}
        aria-hidden={activePage !== 1}
        className="fixed inset-0 h-svh w-full overflow-hidden border-t border-[#262626] bg-[#050505] shadow-[0_-32px_90px_rgba(0,0,0,0.95)] will-change-transform"
        style={getPageDeckStyle(1)}
      >
        {/* Subtle right edge fade behind the desktop rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-y-0 right-0 z-[55] hidden w-24 bg-gradient-to-l from-[#050505] via-[#050505]/70 to-transparent md:block"
        />

        <div
          ref={(el) => {
            pageScrollRefs.current[1] = el;
          }}
          className="deck-scroll h-full w-full overflow-y-auto pt-24 pb-20 md:pt-28"
        >
          <div className="mx-auto max-w-7xl px-5 md:px-12 md:pr-28">
            <div className="mb-10 flex flex-col justify-between gap-6 border-b border-[#1F1F1F] pb-6 md:flex-row md:items-end">
              <div>
                <p className="font-mono-tech mb-2 text-[11px] tracking-[0.16em] text-[#B8B5AE] uppercase">
                  02 / SELECTED WORK · BY SKILL
                </p>
                <h2 className="font-bodoni text-4xl font-bold tracking-tight md:text-6xl">
                  Selected Work
                </h2>
              </div>

              <div className="flex flex-col items-start gap-3 md:items-end">
                <p className="max-w-md text-sm leading-relaxed text-[#A4A19A] md:text-right">
                  Hover any moving card to pause its track and pop it forward.
                  Click any card to view its full posters or play the reel.
                </p>
                <div className="font-mono-tech flex flex-wrap items-center gap-2 text-[10px] tracking-[0.12em] uppercase">
                  {worksBySkill.map((s) => (
                    <button
                      key={s.discipline}
                      type="button"
                      onClick={() => scrollToSkillSection(s.discipline)}
                      className="cursor-pointer border border-[#2C2C2C] bg-black px-2.5 py-1.5 text-[#B5B2AA] transition-colors hover:border-[#F4F2ED] hover:text-white"
                    >
                      {s.code} {s.discipline}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-12">
            {worksBySkill.map((section) => (
              <div
                key={section.discipline}
                ref={(el) => {
                  skillSectionRefs.current[section.discipline] = el;
                }}
                className="scroll-mt-24"
              >
                <div className="mx-auto mb-4 flex max-w-7xl flex-col justify-between gap-2 px-5 sm:flex-row sm:items-end md:px-12 md:pr-28">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[#B8B5AE]">
                      SKILL {section.code}
                    </span>
                    <h3 className="font-bodoni text-2xl font-bold tracking-tight text-[#F4F2ED] md:text-3xl">
                      {section.discipline}
                    </h3>
                  </div>
                  <p className="font-mono-tech text-[10.5px] tracking-[0.12em] text-[#9A9790] uppercase">
                    {section.subtitle} · (
                    {String(section.items.length).padStart(2, '0')} WORKS)
                  </p>
                </div>

                <div className="skill-marquee-viewport py-6">
                  <div
                    className={`skill-marquee-track gap-5 px-2.5 ${
                      section.direction === 'left'
                        ? 'skill-marquee-left'
                        : 'skill-marquee-right'
                    }`}
                    style={
                      {
                        '--marquee-duration': `${section.durationSec}s`,
                      } as React.CSSProperties
                    }
                  >
                    {section.loopItems.map((item, idx) => {
                      const isClone = idx >= section.items.length;
                      const hasVideo = item.gallery.some(
                        (g) => g.mediaType === 'video'
                      );
                      return (
                        <button
                          key={`${section.discipline}-${item.id}-${idx}`}
                          type="button"
                          onClick={() => setSelectedWork(item)}
                          tabIndex={isClone ? -1 : 0}
                          aria-hidden={isClone ? true : undefined}
                          className="work-marquee-card group flex w-[310px] shrink-0 cursor-pointer flex-col overflow-hidden border border-[#242424] bg-[#080808] text-left sm:w-[390px]"
                        >
                          <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#1D1D1D] bg-black">
                            <img
                              src={item.image}
                              alt={isClone ? '' : item.imageAlt}
                              loading="lazy"
                              className="h-full w-full object-cover opacity-88 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-100"
                            />
                            <div className="font-mono-tech absolute top-2.5 left-2.5 bg-black/85 px-2 py-0.5 text-[9.5px] tracking-[0.12em] text-[#E2DFD7] uppercase backdrop-blur-xs">
                              {item.index} · {item.year}
                            </div>
                            {hasVideo && (
                              <span className="font-mono-tech absolute top-2.5 right-2.5 flex items-center gap-1 bg-black/85 px-2 py-0.5 text-[9.5px] tracking-[0.1em] text-[#F4F2ED] uppercase">
                                <Play className="h-2.5 w-2.5 fill-current" />
                                VIDEO
                              </span>
                            )}
                          </div>

                          <div className="flex flex-1 flex-col justify-between p-4 md:p-5">
                            <div>
                              <p className="font-mono-tech text-[10px] tracking-[0.12em] text-[#9A9790] uppercase">
                                {item.client}
                              </p>
                              <h4 className="font-bodoni mt-1.5 text-xl leading-snug font-bold text-[#F4F2ED] transition-colors group-hover:text-white">
                                {item.title}
                              </h4>
                              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#A4A19A] transition-colors group-hover:text-[#CFCBC2]">
                                {item.summary}
                              </p>
                            </div>

                            <div className="font-mono-tech mt-4 flex items-center justify-between border-t border-[#1D1D1D] pt-3 text-[10px] tracking-[0.12em] text-[#9A9790] uppercase transition-colors group-hover:text-[#F4F2ED]">
                              <span>{item.category}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mx-auto mt-10 flex max-w-7xl items-center justify-between px-5 md:px-12 md:pr-28">
            <button
              type="button"
              onClick={() => goToPage(0)}
              className="font-mono-tech flex cursor-pointer items-center gap-2 border border-[#2C2C2C] px-4 py-2.5 text-[10.5px] tracking-[0.14em] text-[#B8B5AE] uppercase transition-colors hover:border-[#F4F2ED] hover:text-white"
            >
              <ArrowUp className="h-3.5 w-3.5" /> BACK TO TOP
            </button>
            <button
              type="button"
              onClick={() => goToPage(2)}
              className="font-mono-tech flex cursor-pointer items-center gap-2 border border-[#2C2C2C] px-5 py-2.5 text-[10.5px] tracking-[0.14em] text-[#D8D5CD] uppercase transition-colors hover:border-[#F4F2ED] hover:text-white"
            >
              CONTINUE TO MY STORY <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* PAGE 2: MY STORY (TIMELINE WITH ROLLING YEAR COUNTER) */}
      <section
        id="story"
        inert={activePage !== 2 ? true : undefined}
        aria-hidden={activePage !== 2}
        className="fixed inset-0 h-svh w-full overflow-hidden border-t border-[#262626] bg-[#030303] shadow-[0_-32px_90px_rgba(0,0,0,0.95)] will-change-transform"
        style={getPageDeckStyle(2)}
      >
        <div
          ref={storyScrollRef}
          className="deck-scroll h-full w-full overflow-y-auto"
        >
          <StorySection
            scrollContainerRef={storyScrollRef}
            isActive={activePage === 2}
            onOpenResume={() => setResumeOpen(true)}
            onNavigatePage={goToPage}
          />
        </div>
      </section>

      {/* PAGE 3: CRAFT & DISCIPLINES */}
      <section
        id="craft"
        inert={activePage !== 3 ? true : undefined}
        aria-hidden={activePage !== 3}
        className="fixed inset-0 h-svh w-full overflow-hidden border-t border-[#262626] bg-[#040404] shadow-[0_-32px_90px_rgba(0,0,0,0.95)] will-change-transform"
        style={getPageDeckStyle(3)}
      >
        <div
          ref={(el) => {
            pageScrollRefs.current[3] = el;
          }}
          className="deck-scroll flex h-full w-full flex-col overflow-y-auto px-5 pt-24 pb-16 md:px-12 md:pr-28"
        >
          <div className="mx-auto my-auto w-full max-w-7xl">
            <div
              key={`craft-head-${activePage === 3}`}
              className={`mb-10 flex flex-col justify-between gap-6 border-b border-[#1F1F1F] pb-6 md:mb-12 md:flex-row md:items-end ${
                activePage === 3 ? 'page-card-in' : ''
              }`}
            >
              <div>
                <p className="font-mono-tech mb-2 text-[11px] tracking-[0.16em] text-[#B8B5AE] uppercase">
                  04 / DISCIPLINES
                </p>
                <h2 className="font-bodoni text-4xl font-bold tracking-tight md:text-6xl">
                  Logic × Creativity
                </h2>
              </div>

              <div className="font-mono-tech flex items-center gap-3 text-[10px] tracking-[0.14em] text-[#B8B5AE] uppercase">
                <button
                  type="button"
                  onClick={() => goToPage(2)}
                  className="flex cursor-pointer items-center gap-1 border border-[#2C2C2C] px-3 py-1.5 hover:border-[#F4F2ED] hover:text-white"
                >
                  <ArrowUp className="h-3 w-3" /> STORY
                </button>
                <button
                  type="button"
                  onClick={() => goToPage(4)}
                  className="flex cursor-pointer items-center gap-1 border border-[#2C2C2C] px-3 py-1.5 hover:border-[#F4F2ED] hover:text-white"
                >
                  ABOUT &amp; HIRE <ArrowDown className="h-3 w-3" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-px bg-[#1F1F1F] md:grid-cols-3">
              {DISCIPLINES.map((d, idx) => (
                <div
                  key={`${d.code}-${activePage === 3}`}
                  style={{ animationDelay: `${idx * 100}ms` }}
                  className={`bg-black p-7 md:p-10 ${
                    activePage === 3 ? 'page-card-in' : ''
                  }`}
                >
                  <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[#B8B5AE]">
                    {d.code}
                  </span>
                  <h3 className="font-bodoni mt-4 text-3xl font-bold text-[#F4F2ED] md:min-h-[2.2em] md:text-[2rem] lg:text-[2.15rem]">
                    {d.name}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-[#A4A19A]">
                    {d.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PAGE 4: ABOUT, CV & DIRECT HIRE ME EMAIL COMPOSER */}
      <section
        id="about"
        inert={activePage !== 4 ? true : undefined}
        aria-hidden={activePage !== 4}
        className="fixed inset-0 h-svh w-full overflow-hidden border-t border-[#262626] bg-black shadow-[0_-32px_90px_rgba(0,0,0,0.95)] will-change-transform"
        style={getPageDeckStyle(4)}
      >
        <div
          ref={(el) => {
            pageScrollRefs.current[4] = el;
          }}
          className="deck-scroll flex h-full w-full flex-col justify-between overflow-y-auto px-5 pt-24 pb-8 md:px-12 md:pr-28"
        >
          <div className="mx-auto my-auto grid w-full max-w-7xl grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Bio, CV Actions & Direct Contact Channels */}
            <div
              key={`about-left-${activePage === 4}`}
              className={`flex flex-col justify-between lg:col-span-5 ${
                activePage === 4 ? 'page-card-in' : ''
              }`}
            >
              <div>
                <p className="font-mono-tech mb-3 text-[11px] tracking-[0.16em] text-[#B8B5AE] uppercase">
                  05 / ABOUT · CV · HIRE ME
                </p>
                <h2 className="font-bodoni text-4xl leading-[1.05] font-bold tracking-tight md:text-5xl">
                  Tafhimul Islam Tahabi
                </h2>
                <p className="mt-5 text-sm leading-relaxed text-[#B5B2AA] md:text-base">
                  Applied Mathematics undergraduate (BSc 2025–29) at the
                  University of Dhaka, bridging analytical problem-solving with
                  graphic design, video editing, and Linux server operations.
                </p>

                {/* CV & Resume Buttons */}
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setResumeOpen(true)}
                    className="font-mono-tech inline-flex cursor-pointer items-center gap-2 bg-[#F4F2ED] px-4 py-2.5 text-[10.5px] font-medium tracking-[0.13em] text-black uppercase transition-opacity hover:opacity-90"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    VIEW FULL CV
                  </button>
                  <a
                    href={PROFILE.cvPdfUrl}
                    download="Tafhimul_Islam_Tahabi_CV.pdf"
                    className="font-mono-tech inline-flex items-center gap-2 border border-[#363636] px-4 py-2.5 text-[10.5px] tracking-[0.13em] text-[#E2DFD7] uppercase transition-colors hover:border-[#F4F2ED] hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    DOWNLOAD PDF
                  </a>
                </div>
              </div>

              <div className="mt-8 space-y-2.5 border-t border-[#1F1F1F] pt-6">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="flex items-center justify-between border border-[#282828] px-4 py-2.5 text-sm text-[#F4F2ED] transition-colors hover:border-[#F4F2ED]"
                >
                  <span className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 text-[#9A9790]" />
                    {PROFILE.email}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#9A9790]" />
                </a>
                <a
                  href={PROFILE.phoneHref}
                  className="flex items-center justify-between border border-[#282828] px-4 py-2.5 text-sm text-[#F4F2ED] transition-colors hover:border-[#F4F2ED]"
                >
                  <span className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-[#9A9790]" />
                    {PROFILE.phone}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#9A9790]" />
                </a>
              </div>
            </div>

            {/* Right: Write & Send Directly to Email (Hire Me Composer) */}
            <div
              key={`about-right-${activePage === 4}`}
              style={{ animationDelay: '100ms' }}
              className={`border border-[#242424] bg-[#060606] p-6 md:p-8 lg:col-span-7 ${
                activePage === 4 ? 'page-card-in' : ''
              }`}
            >
              <div className="flex items-baseline justify-between gap-4 border-b border-[#1E1E1E] pb-4">
                <div>
                  <p className="font-mono-tech text-[10.5px] tracking-[0.16em] text-[#B8B5AE] uppercase">
                    HIRE ME · DIRECT TO EMAIL
                  </p>
                  <h3 className="font-bodoni mt-1 text-2xl font-bold text-[#F4F2ED] md:text-3xl">
                    Write a note &amp; send it straight to me
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => goToPage(0)}
                  className="font-mono-tech hidden cursor-pointer items-center gap-1 border border-[#2C2C2C] px-2.5 py-1 text-[10px] tracking-[0.12em] text-[#B8B5AE] uppercase hover:border-white hover:text-white sm:flex"
                >
                  <ArrowUp className="h-3 w-3" /> TOP
                </button>
              </div>

              <form
                onSubmit={handleInlineSubmit}
                className="mt-5 space-y-4"
                noValidate
              >
                <div>
                  <span className="font-mono-tech mb-2 block text-[10px] tracking-[0.14em] text-[#9A9790] uppercase">
                    Select Topic
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {CONTACT_NEED_OPTIONS.map((opt) => {
                      const active = inlineNeed === opt.label;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setInlineNeed(opt.label)}
                          className={`font-mono-tech cursor-pointer border px-2.5 py-1.5 text-[10px] tracking-[0.08em] uppercase transition-colors ${
                            active
                              ? 'border-[#F4F2ED] bg-[#F4F2ED] text-black'
                              : 'border-[#2C2C2C] bg-black text-[#A4A19A] hover:border-[#666666] hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <input
                    type="text"
                    aria-label="Your Name"
                    placeholder="Your Name *"
                    value={inlineName}
                    onChange={(e) => setInlineName(e.target.value)}
                    className="w-full border border-[#2C2C2C] bg-black px-3.5 py-2.5 text-sm text-[#F4F2ED] placeholder-[#8A8882] focus:border-[#F4F2ED] focus:outline-none"
                  />
                  <input
                    type="email"
                    aria-label="Your Reply Email"
                    placeholder="Your Reply Email *"
                    value={inlineEmail}
                    onChange={(e) => setInlineEmail(e.target.value)}
                    className="w-full border border-[#2C2C2C] bg-black px-3.5 py-2.5 text-sm text-[#F4F2ED] placeholder-[#8A8882] focus:border-[#F4F2ED] focus:outline-none"
                  />
                </div>

                <textarea
                  aria-label="Your Message"
                  rows={4}
                  placeholder="Write your project details, timeline, or question here..."
                  value={inlineMessage}
                  onChange={(e) => setInlineMessage(e.target.value)}
                  className="w-full resize-y border border-[#2C2C2C] bg-black px-3.5 py-2.5 text-sm text-[#F4F2ED] placeholder-[#8A8882] focus:border-[#F4F2ED] focus:outline-none"
                />

                {inlineError && (
                  <p className="font-mono-tech text-xs text-[#F4F2ED]">
                    {inlineError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  {inlineMailto ? (
                    <a
                      href={inlineMailto}
                      className="font-mono-tech text-[10.5px] text-[#F4F2ED] underline underline-offset-4"
                    >
                      Email app didn&apos;t open? Click here &#8599;
                    </a>
                  ) : (
                    <span className="font-mono-tech text-[10px] tracking-[0.12em] text-[#9A9790] uppercase">
                      OPENS PRE-FILLED EMAIL TO {PROFILE.email}
                    </span>
                  )}

                  <button
                    type="submit"
                    className="font-mono-tech inline-flex cursor-pointer items-center gap-2 bg-[#F4F2ED] px-5 py-3 text-[11px] font-medium tracking-[0.14em] text-black uppercase transition-opacity hover:opacity-90"
                  >
                    <span>WRITE TO MY EMAIL</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>
            </div>
          </div>

          <footer className="font-mono-tech mx-auto mt-8 flex w-full max-w-7xl flex-col justify-between gap-2 border-t border-[#1F1F1F] pt-5 text-[10.5px] tracking-[0.14em] text-[#9A9790] uppercase sm:flex-row">
            <span>© 2026 TAFHIMUL ISLAM TAHABI</span>
            <span>DHAKA, BD</span>
          </footer>
        </div>
      </section>

      {/* Project Case Study Modal */}
      <WorkDetailModal
        work={selectedWork}
        onClose={() => setSelectedWork(null)}
        onSelectAdjacent={handleSelectAdjacent}
      />

      {/* Full CV / Resume Modal */}
      <ResumeModal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
        onOpenHireMe={() => setHireModalOpen(true)}
      />

      {/* Hire Me / Write to Email Modal */}
      <HireMeModal
        open={hireModalOpen}
        onClose={() => setHireModalOpen(false)}
      />
    </div>
  );
}

export default App;
