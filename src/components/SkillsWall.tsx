import { type MouseEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { SKILL_DOORS } from '../data/portfolioData';
import { ImageWithFallback } from './ImageWithFallback';
import type { DoorDiveState } from './DoorDiveOverlay';
import { trackEvent } from '../utils/analytics';

interface SkillsWallProps {
  onDiveDoor?: (state: DoorDiveState) => void;
  divingSlug?: string | null;
}

export function SkillsWall({ onDiveDoor, divingSlug }: SkillsWallProps) {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const casingRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragging, setDragging] = useState(false);

  const dragState = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  const syncActiveDoor = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let closestIdx = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cardCenter = card.offsetLeft + card.clientWidth / 2;
      const distance = Math.abs(cardCenter - trackCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIdx = idx;
      }
    });

    setActiveIndex(closestIdx);
  }, []);

  useEffect(() => {
    syncActiveDoor();
    window.addEventListener('resize', syncActiveDoor, { passive: true });
    return () => window.removeEventListener('resize', syncActiveDoor);
  }, [syncActiveDoor]);

  const scrollToDoor = (index: number) => {
    const track = trackRef.current;
    const clamped = Math.max(0, Math.min(SKILL_DOORS.length - 1, index));
    const card = cardRefs.current[clamped];
    if (!track || !card) return;

    const targetLeft = card.offsetLeft - (track.clientWidth - card.clientWidth) / 2;
    setActiveIndex(clamped);
    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (!trackRef.current || window.innerWidth >= 1280) return;
    dragState.current = {
      active: true,
      startX: event.pageX - trackRef.current.offsetLeft,
      startScrollLeft: trackRef.current.scrollLeft,
      moved: false,
    };
    setDragging(true);
  };

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!dragState.current.active || !trackRef.current) return;
    const x = event.pageX - trackRef.current.offsetLeft;
    const walk = x - dragState.current.startX;
    if (Math.abs(walk) > 6) {
      dragState.current.moved = true;
    }
    trackRef.current.scrollLeft = dragState.current.startScrollLeft - walk * 1.15;
  };

  const endDrag = () => {
    dragState.current.active = false;
    setDragging(false);
  };

  const scrollWall = (direction: 'prev' | 'next') => {
    const nextIdx = direction === 'next' ? activeIndex + 1 : activeIndex - 1;
    scrollToDoor(nextIdx);
  };

  return (
    <section
      id="skills-wall"
      aria-labelledby="skills-wall-heading"
      className="py-12 sm:py-24 lg:py-28"
    >
      {/* Centered section header */}
      <div className="mx-auto max-w-[1380px] px-4 text-center sm:px-8 lg:px-12">
        <h2
          id="skills-wall-heading"
          className="font-display text-2xl font-medium tracking-tight text-[#ededed] sm:text-5xl"
        >
          My work, one door per skill
        </h2>
        <p className="mt-2 text-xs text-[#aaa398] sm:mt-3 sm:text-sm">
          <span className="xl:hidden">Swipe along the wall · Tap any door to enter</span>
          <span className="hidden xl:inline">
            Swipe along the wall · Hover a door to peek behind it
          </span>
        </p>
      </div>

      {/* Centered swipeable door carousel on mobile/tablet; centered 5-door gallery on desktop */}
      <div className="mt-7 sm:mt-11 lg:mt-12">
        <div
          ref={trackRef}
          onScroll={syncActiveDoor}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={endDrag}
          onMouseLeave={endDrag}
          aria-label="Five interactive skill doors"
          className={`no-scrollbar flex items-center gap-4 overflow-x-auto px-[calc(50%-min(36vw,132px))] pb-4 sm:gap-6 sm:px-[calc(50%-150px)] sm:pb-6 xl:mx-auto xl:max-w-[1380px] xl:justify-center xl:gap-5 xl:overflow-visible xl:px-12 xl:pb-2 ${
            dragging
              ? 'cursor-grabbing select-none'
              : 'snap-x snap-mandatory cursor-grab xl:cursor-default xl:snap-none'
          }`}
        >
          {SKILL_DOORS.map((door, idx) => {
            const isOpen = hoveredSlug === door.slug;
            const isCentered = activeIndex === idx;

            return (
              <motion.div
                key={door.slug}
                ref={(node) => {
                  cardRefs.current[idx] = node;
                }}
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.35,
                  delay: prefersReducedMotion ? 0 : idx * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`w-[min(72vw,264px)] shrink-0 snap-center transition-all duration-300 sm:w-[300px] xl:w-[244px] xl:scale-100 xl:opacity-100 2xl:w-[256px] ${
                  isCentered ? 'scale-100 opacity-100' : 'scale-[0.93] opacity-60'
                }`}
              >
                <Link
                  to={door.route}
                  data-cursor-label="Open Door"
                  draggable={false}
                  onMouseEnter={() => setHoveredSlug(door.slug)}
                  onMouseLeave={() =>
                    setHoveredSlug((prev) => (prev === door.slug ? null : prev))
                  }
                  onFocus={() => {
                    setHoveredSlug(door.slug);
                    if (window.innerWidth < 1280) {
                      scrollToDoor(idx);
                    }
                  }}
                  onBlur={() =>
                    setHoveredSlug((prev) => (prev === door.slug ? null : prev))
                  }
                  onClick={(event) => {
                    if (dragState.current.moved) {
                      event.preventDefault();
                      return;
                    }
                    trackEvent('skill_door_clicked', {
                      skill: door.slug,
                      route: door.route,
                    });

                    const isModifiedClick =
                      event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey ||
                      event.button !== 0;

                    if (
                      !prefersReducedMotion &&
                      onDiveDoor &&
                      !divingSlug &&
                      !isModifiedClick
                    ) {
                      const casingEl = casingRefs.current[idx];
                      if (casingEl) {
                        event.preventDefault();
                        const r = casingEl.getBoundingClientRect();
                        onDiveDoor({
                          door,
                          rect: {
                            top: r.top,
                            left: r.left,
                            width: r.width,
                            height: r.height,
                          },
                          wasHovered: hoveredSlug === door.slug,
                        });
                      }
                    }
                  }}
                  aria-label={`Open ${door.title} door — ${door.shortRole}`}
                  className="group relative block focus-visible:outline-none"
                >
                  {/* Architectural door casing & floor threshold */}
                  <div
                    ref={(node) => {
                      casingRefs.current[idx] = node;
                    }}
                    className={`perspective-1200 relative h-[370px] w-full overflow-hidden rounded-t-[10px] rounded-b-[3px] border border-[#ededed]/10 bg-[#141415] p-[8px] pb-[7px] sm:h-[448px] sm:p-[10px] sm:pb-[8px] xl:h-[472px] ${
                      divingSlug === door.slug ? 'opacity-0' : ''
                    }`}
                  >
                    {/* Inner recessed frame molding */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[4px] bottom-[6px] rounded-t-[6px] border border-[#ededed]/6"
                    />

                    {/* Subtle floor threshold sill at bottom of doorway */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[6px] border-t border-[#ededed]/12 bg-[#1c1a18] sm:h-[7px]"
                    />

                    {/* INTERIOR BEHIND THE DOOR (preview revealed when door swings ajar) */}
                    <div className="relative h-full w-full overflow-hidden rounded-t-[4px] rounded-b-[1px] bg-[#161313] shadow-[inset_0_2px_12px_rgba(0,0,0,0.85)]">
                      <ImageWithFallback
                        src={door.image}
                        alt={door.imageAlt}
                        fallbackTitle={door.title}
                        className={`h-full w-full object-cover transition-transform duration-700 ${
                          door.imageScaleClass ?? ''
                        } ${isOpen ? 'scale-105' : 'scale-100'}`}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#141415]/92 via-[#141415]/35 to-[#141415]/15"
                      />

                      {/* Warm spill light inside doorway */}
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                          isOpen ? 'opacity-100' : 'opacity-40'
                        }`}
                        style={{
                          background:
                            'radial-gradient(circle at 80% 35%, rgba(255,90,54,0.24), transparent 60%)',
                        }}
                      />

                      {/* Preview copy inside room */}
                      <div className="absolute right-4 bottom-4 left-4 sm:right-5 sm:bottom-5 sm:left-5">
                        <p className="font-mono text-[11px] text-[#FF5A36] tabular-nums sm:text-xs">
                          {door.projects.length} selected works
                        </p>
                        <p className="mt-1 text-xs font-medium text-[#ededed] sm:mt-1.5 sm:text-sm">
                          {door.doorPreviewTag}
                        </p>
                        <span className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#ededed] sm:mt-3">
                          <span>Enter room</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 text-[#FF5A36]"
                            aria-hidden="true"
                          />
                        </span>
                      </div>

                      {/* SWINGING ARCHITECTURAL DOOR LEAF (hinged on left edge) */}
                      <motion.div
                        animate={{
                          rotateY: isOpen ? (prefersReducedMotion ? -8 : -40) : 0,
                          x: isOpen ? (prefersReducedMotion ? -4 : -6) : 0,
                        }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                          transformOrigin: 'left center',
                          backgroundImage:
                            'repeating-linear-gradient(90deg, rgba(244,239,234,0.018) 0px, rgba(244,239,234,0.018) 1px, transparent 1px, transparent 7px), linear-gradient(180deg, #292525 0%, #221E1E 52%, #1B1818 100%)',
                        }}
                        className="preserve-3d absolute inset-0 flex flex-col rounded-t-[4px] rounded-b-[1px] border border-[#F4EFEA]/14 px-5 pt-5 pb-3.5 shadow-[inset_1px_1px_0_rgba(244,239,234,0.11),inset_-2px_0_5px_rgba(0,0,0,0.6),16px_0_34px_rgba(0,0,0,0.68)] sm:px-6 sm:pt-6 sm:pb-4"
                      >
                        {/* Warm ambient light edge along right thickness when ajar */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-y-0 right-0 w-[2px] bg-gradient-to-b from-[#FF5A36]/0 via-[#FF5A36]/55 to-[#FF5A36]/0 transition-opacity duration-300 ${
                            isOpen ? 'opacity-100' : 'opacity-0'
                          }`}
                        />

                        {/* Left-edge architectural barrel hinges */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-[15%] left-0 flex h-8 w-[5px] flex-col justify-between rounded-r-[2px] border-y border-r border-[#F4EFEA]/22 bg-gradient-to-b from-[#453F3D] via-[#2B2726] to-[#1A1717] py-[3px] shadow-[1px_1px_3px_rgba(0,0,0,0.75)] sm:h-9"
                        >
                          <span className="h-[1px] w-full bg-[#0F0D0D]/80" />
                          <span className="h-[1px] w-full bg-[#0F0D0D]/80" />
                        </div>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-[16%] left-0 flex h-8 w-[5px] flex-col justify-between rounded-r-[2px] border-y border-r border-[#F4EFEA]/22 bg-gradient-to-b from-[#453F3D] via-[#2B2726] to-[#1A1717] py-[3px] shadow-[1px_1px_3px_rgba(0,0,0,0.75)] sm:h-9"
                        >
                          <span className="h-[1px] w-full bg-[#0F0D0D]/80" />
                          <span className="h-[1px] w-full bg-[#0F0D0D]/80" />
                        </div>

                        {/* Upper recessed beveled door panel (houses ONLY the skill name) */}
                        <div className="flex flex-[1.35] rounded-[3px] border border-[#0C0A0A]/90 bg-[#181515] p-[5px] shadow-[inset_0_3px_9px_rgba(0,0,0,0.75),0_1px_0_rgba(244,239,234,0.09)] sm:p-[6px]">
                          <div className="flex h-full w-full flex-col items-center justify-center rounded-[2px] border border-[#F4EFEA]/10 bg-gradient-to-b from-[#262222] via-[#211E1E] to-[#1C1919] px-3 text-center shadow-[inset_0_1px_0_rgba(244,239,234,0.1),0_2px_7px_rgba(0,0,0,0.5)]">
                            <span
                              aria-hidden="true"
                              className="mb-3 block h-[2px] w-6 rounded-full bg-[#FF5A36]/75 transition-all duration-300 group-hover:w-10 group-hover:bg-[#FF5A36]"
                            />
                            <h3 className="font-display text-lg leading-snug font-medium tracking-tight text-[#ededed] sm:text-[1.35rem]">
                              {door.title}
                            </h3>
                          </div>
                        </div>

                        {/* Center lock rail divider */}
                        <div aria-hidden="true" className="h-4 shrink-0 sm:h-5" />

                        {/* Lower recessed beveled door panel */}
                        <div
                          aria-hidden="true"
                          className="flex flex-[0.9] rounded-[3px] border border-[#0C0A0A]/90 bg-[#181515] p-[5px] shadow-[inset_0_3px_9px_rgba(0,0,0,0.75),0_1px_0_rgba(244,239,234,0.09)] sm:p-[6px]"
                        >
                          <div className="h-full w-full rounded-[2px] border border-[#F4EFEA]/9 bg-gradient-to-b from-[#242020] via-[#1F1C1C] to-[#1A1717] shadow-[inset_0_1px_0_rgba(244,239,234,0.08),0_2px_7px_rgba(0,0,0,0.5)]" />
                        </div>

                        {/* Subtle satin dark-metal kickplate near bottom rail */}
                        <div
                          aria-hidden="true"
                          className="mt-3 h-2 w-full shrink-0 rounded-[1px] border-t border-[#F4EFEA]/12 bg-gradient-to-r from-[#181515] via-[#2C2726] to-[#181515] sm:mt-3.5 sm:h-2.5"
                        />

                        {/* Architectural door lever handle, escutcheon plate & keyhole on right stile */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-[61%] right-[7px] -translate-y-1/2 sm:right-[9px]"
                        >
                          {/* Vertical escutcheon backplate */}
                          <div className="relative flex h-14 w-3.5 flex-col items-center justify-between rounded-full border border-[#F4EFEA]/18 bg-gradient-to-b from-[#3A3433] via-[#242020] to-[#181515] py-2 shadow-[0_4px_10px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(244,239,234,0.2)] sm:h-16 sm:w-4 sm:py-2.5">
                            {/* Handle rose & vermilion accent collar */}
                            <div className="relative flex h-2.5 w-2.5 items-center justify-center rounded-full border border-[#FF5A36]/60 bg-[#2C2727] shadow-[0_1px_3px_rgba(0,0,0,0.8)] transition-colors duration-300 group-hover:border-[#FF5A36] sm:h-3 sm:w-3">
                              {/* Horizontal lever handle extending leftward */}
                              <div className="absolute right-[2px] h-[5px] w-7 origin-right rounded-full border border-[#F4EFEA]/25 bg-gradient-to-b from-[#EAE1DA] via-[#BFB5AE] to-[#7D746E] shadow-[0_3px_6px_rgba(0,0,0,0.75)] transition-transform duration-300 group-hover:-rotate-[12deg] sm:h-[6px] sm:w-8" />
                            </div>

                            {/* Keyhole silhouette */}
                            <div className="flex flex-col items-center">
                              <span className="block h-[4px] w-[4px] rounded-full bg-[#0E0C0C] ring-1 ring-[#F4EFEA]/14" />
                              <span className="-mt-[1px] block h-[5px] w-[2px] rounded-b-full bg-[#0E0C0C]" />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Centered swipe controls & progress dots on mobile & tablet */}
        <div className="mx-auto mt-3 flex max-w-[1380px] items-center justify-center gap-4 px-4 xl:hidden">
          <button
            type="button"
            onClick={() => scrollWall('prev')}
            disabled={activeIndex === 0}
            aria-label="Scroll skills wall left"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#ededed]/12 bg-[#1c1a18] text-[#ededed] transition-colors hover:border-[#FF5A36] hover:text-[#FF5A36] disabled:opacity-35 disabled:hover:border-[#ededed]/12 disabled:hover:text-[#ededed]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div
            role="tablist"
            aria-label="Select a skill door"
            className="flex items-center gap-2"
          >
            {SKILL_DOORS.map((door, idx) => {
              const isActive = activeIndex === idx;
              return (
                <button
                  key={door.slug}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show ${door.title} door (${idx + 1} of ${SKILL_DOORS.length})`}
                  onClick={() => scrollToDoor(idx)}
                  className="inline-flex h-8 items-center justify-center px-1 focus-visible:outline-none"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-6 bg-[#FF5A36]'
                        : 'w-1.5 bg-[#ededed]/25 hover:bg-[#ededed]/50'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollWall('next')}
            disabled={activeIndex === SKILL_DOORS.length - 1}
            aria-label="Scroll skills wall right"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#ededed]/12 bg-[#1c1a18] text-[#ededed] transition-colors hover:border-[#FF5A36] hover:text-[#FF5A36] disabled:opacity-35 disabled:hover:border-[#ededed]/12 disabled:hover:text-[#ededed]"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
