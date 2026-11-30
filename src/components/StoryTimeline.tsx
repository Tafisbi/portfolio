import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { STORY_TIMELINE } from '../data/portfolioData';
import { extractYearDigits, formatProgressCounter } from '../utils/portfolioLogic';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

function RollingDigit({
  digit,
  reducedMotion,
}: {
  digit: string;
  reducedMotion: boolean;
}) {
  const numericIndex = Number.isNaN(Number(digit)) ? 0 : Number(digit);

  if (reducedMotion) {
    return (
      <span className="inline-block w-[0.62em] text-center font-display tabular-nums">
        {digit}
      </span>
    );
  }

  return (
    <span className="relative inline-block h-[1.08em] w-[0.64em] overflow-hidden align-top">
      <motion.span
        animate={{ y: `-${numericIndex * 10}%` }}
        transition={{
          type: 'spring',
          stiffness: 180,
          damping: 22,
          mass: 0.7,
        }}
        className="flex flex-col"
      >
        {DIGITS.map((item) => (
          <span
            key={item}
            className="flex h-[1.08em] items-center justify-center font-display tabular-nums"
          >
            {item}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export function StoryTimeline() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const entryRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const elements = entryRefs.current.filter(Boolean) as HTMLElement[];
    if (elements.length === 0) return;

    const handleScroll = () => {
      const viewportAnchor = window.innerHeight * 0.36;
      let closestIndex = 0;
      let closestDistance = Number.POSITIVE_INFINITY;

      elements.forEach((el, index) => {
        const rect = el.getBoundingClientRect();
        const cardCenter = rect.top + Math.min(rect.height * 0.35, 120);
        const distance = Math.abs(cardCenter - viewportAnchor);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = index;
        }
      });

      setActiveIndex(closestIndex);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const activeEntry = STORY_TIMELINE[activeIndex] ?? STORY_TIMELINE[0];
  const digits = extractYearDigits(activeEntry.yearMarker);
  const counterLabel = formatProgressCounter(activeIndex, STORY_TIMELINE.length);

  const jumpToEntry = (index: number) => {
    setActiveIndex(index);
    const el = entryRefs.current[index];
    el?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  };

  return (
    <section
      id="my-story"
      aria-labelledby="story-heading"
      className="py-12 sm:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Scroll-pinned left column: title, slot-machine year counter, 01 / 05 progress */}
          <div className="min-w-0 lg:col-span-5">
            <div className="min-w-0 lg:sticky lg:top-28">
              <h2
                id="story-heading"
                className="font-display text-2xl font-medium tracking-tight text-[#ededed] sm:text-5xl"
              >
                Let&apos;s go back in time.
              </h2>

              {/* Slot-machine rolling year display */}
              <div className="mt-5 py-4 sm:mt-8 sm:py-6">
                <div className="flex items-baseline justify-between gap-4">
                  <div
                    aria-label={`Active timeline year ${activeEntry.yearMarker}`}
                    className="text-[2.75rem] leading-none font-bold tracking-tight text-[#ededed] sm:text-[clamp(3.75rem,8vw,6.25rem)]"
                  >
                    {digits.map((digit, index) => (
                      <RollingDigit
                        key={index}
                        digit={digit}
                        reducedMotion={prefersReducedMotion}
                      />
                    ))}
                  </div>

                  <span
                    aria-live="polite"
                    className="font-mono text-xs font-medium text-[#FF5A36] tabular-nums sm:text-sm"
                  >
                    {counterLabel}
                  </span>
                </div>

                {/* Progress rail */}
                <div className="mt-3.5 h-px w-full overflow-hidden bg-[#ededed]/12 sm:mt-5">
                  <motion.div
                    className="h-full origin-left bg-[#FF5A36]"
                    animate={{
                      scaleX: (activeIndex + 1) / STORY_TIMELINE.length,
                    }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>

                <p className="mt-3 text-xs text-[#aaa398] sm:mt-4 sm:text-sm">
                  {activeEntry.role} ·{' '}
                  <span className="text-[#ededed]">{activeEntry.company}</span>
                </p>
              </div>

              {/* Compact mobile horizontal chapter switcher */}
              <nav
                aria-label="Timeline chapters mobile"
                className="no-scrollbar mt-4 flex max-w-full gap-2 overflow-x-auto pb-1 lg:hidden"
              >
                {STORY_TIMELINE.map((entry, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => jumpToEntry(idx)}
                      aria-current={isActive ? 'step' : undefined}
                      className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs transition-colors whitespace-nowrap ${
                        isActive
                          ? 'border-[#FF5A36] bg-[#1c1a18] font-medium text-[#ededed]'
                          : 'border-[#ededed]/10 bg-[#1c1a18] text-[#aaa398]'
                      }`}
                    >
                      <span className="font-mono text-[11px] text-[#FF5A36] tabular-nums">
                        {entry.yearMarker}
                      </span>
                      <span>{entry.company}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Desktop chapter navigation */}
              <nav aria-label="Timeline chapters" className="mt-6 hidden lg:block">
                <ol className="space-y-2">
                  {STORY_TIMELINE.map((entry, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <li key={entry.id}>
                        <button
                          type="button"
                          onClick={() => jumpToEntry(idx)}
                          aria-current={isActive ? 'step' : undefined}
                          className={`flex w-full items-baseline justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                            isActive
                              ? 'bg-[#1c1a18] text-[#ededed]'
                              : 'text-[#aaa398] hover:text-[#ededed]'
                          }`}
                        >
                          <span className="flex items-baseline gap-3">
                            <span
                              className={`font-mono text-xs tabular-nums ${
                                isActive ? 'text-[#FF5A36]' : 'text-[#aaa398]/70'
                              }`}
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="font-medium">{entry.company}</span>
                          </span>
                          <span className="font-mono text-xs text-[#aaa398] tabular-nums">
                            {entry.dateRange}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </div>
          </div>

          {/* Right column: 5 chronological entries (newest first, last is degree) */}
          <div className="min-w-0 space-y-4 sm:space-y-8 lg:col-span-7 lg:space-y-12">
            {STORY_TIMELINE.map((entry, index) => {
              const isActive = index === activeIndex;
              return (
                <motion.article
                  key={entry.id}
                  ref={(node) => {
                    entryRefs.current[index] = node;
                  }}
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  data-cursor-label="View Milestone"
                  onClick={() => setActiveIndex(index)}
                  className={`rounded-xl border p-4 transition-colors duration-200 sm:rounded-xl sm:p-6 ${
                    isActive
                      ? 'border-[#FF5A36]/40 bg-[#1c1a18]'
                      : 'border-[#ededed]/8 bg-[#141415] hover:border-[#ededed]/16'
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-[11px] text-[#8a847a] sm:text-xs">
                    <span className="font-mono font-medium text-[#FF5A36] tabular-nums">
                      {entry.dateRange}
                    </span>
                    <span className="font-mono tabular-nums">
                      {String(index + 1).padStart(2, '0')} /{' '}
                      {String(STORY_TIMELINE.length).padStart(2, '0')} · {entry.location}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-lg font-medium tracking-tight text-[#ededed] sm:mt-3 sm:text-xl">
                    {entry.role}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#aaa398] sm:text-sm">
                    {entry.company}
                  </p>

                  <ul className="mt-3 space-y-2 pt-2 text-xs leading-relaxed text-[#ededed]/80 sm:mt-4 sm:space-y-2.5 sm:text-sm">
                    {entry.bullets.map((bullet, bulletIdx) => (
                      <li key={bulletIdx} className="flex items-start gap-2.5 sm:gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF5A36] sm:mt-2"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
