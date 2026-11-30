import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, FileText } from 'lucide-react';
import { STORY_TIMELINE } from '../data/portfolioItems';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

function RollingDigit({ digit }: { digit: string }) {
  const numericIndex = Number.isNaN(Number(digit)) ? 0 : Number(digit);

  return (
    <span className="relative inline-block h-[1.08em] w-[0.64em] overflow-hidden align-top">
      <span
        className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: `translateY(-${numericIndex * 10}%)` }}
      >
        {DIGITS.map((item) => (
          <span
            key={item}
            className="font-bodoni flex h-[1.08em] items-center justify-center tabular-nums"
          >
            {item}
          </span>
        ))}
      </span>
    </span>
  );
}

interface StorySectionProps {
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  isActive: boolean;
  onOpenResume: () => void;
  onNavigatePage: (pageIndex: number) => void;
}

export const StorySection: React.FC<StorySectionProps> = ({
  scrollContainerRef,
  isActive,
  onOpenResume,
  onNavigatePage,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const entryRefs = useRef<(HTMLElement | null)[]>([]);
  const manualLockUntilRef = useRef(0);

  useEffect(() => {
    const scroller = scrollContainerRef.current;
    if (!scroller || !isActive) return;

    const handleScroll = () => {
      if (performance.now() < manualLockUntilRef.current) return;

      if (scroller.scrollTop <= 16) {
        setActiveIndex(0);
        return;
      }
      if (
        scroller.scrollTop + scroller.clientHeight >=
        scroller.scrollHeight - 16
      ) {
        setActiveIndex(STORY_TIMELINE.length - 1);
        return;
      }

      const containerRect = scroller.getBoundingClientRect();
      const anchorY = containerRect.top + containerRect.height * 0.36;
      let closestIdx = 0;
      let closestDist = Number.POSITIVE_INFINITY;

      entryRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cardCenter = rect.top + Math.min(rect.height * 0.35, 120);
        const dist = Math.abs(cardCenter - anchorY);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }
      });

      setActiveIndex(closestIdx);
    };

    handleScroll();
    scroller.addEventListener('scroll', handleScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', handleScroll);
  }, [isActive, scrollContainerRef]);

  const activeEntry = STORY_TIMELINE[activeIndex] ?? STORY_TIMELINE[0];
  const digits = activeEntry.yearMarker.padStart(4, '2').slice(0, 4).split('');
  const counterLabel = `${String(activeIndex + 1).padStart(2, '0')} / ${String(
    STORY_TIMELINE.length
  ).padStart(2, '0')}`;

  const jumpToEntry = (idx: number) => {
    manualLockUntilRef.current = performance.now() + 700;
    setActiveIndex(idx);
    entryRefs.current[idx]?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pt-24 pb-20 md:px-12 md:pr-28 md:pt-28">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left Sticky Column: Title, Rolling Year Slot Counter, Progress Rail & Chapter List */}
        <div className="min-w-0 lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <p className="font-mono-tech mb-2 text-[11px] tracking-[0.16em] text-[#B8B5AE] uppercase">
              03 / TIMELINE · MY STORY
            </p>
            <h2 className="font-bodoni text-4xl font-bold tracking-tight text-[#F4F2ED] md:text-6xl">
              Let&apos;s go back in time.
            </h2>

            {/* Slot-machine rolling year display */}
            <div className="mt-6 border-y border-[#1F1F1F] py-5">
              <div className="flex items-baseline justify-between gap-4">
                <div
                  aria-label={`Active timeline year ${activeEntry.yearMarker}`}
                  className="text-[3.5rem] leading-none font-bold tracking-tight text-[#F4F2ED] sm:text-[5rem]"
                >
                  {digits.map((digit, index) => (
                    <RollingDigit key={index} digit={digit} />
                  ))}
                </div>
                <span
                  aria-live="polite"
                  className="font-mono-tech text-xs font-medium text-[#F4F2ED] tabular-nums sm:text-sm"
                >
                  {counterLabel}
                </span>
              </div>

              {/* Progress rail */}
              <div className="mt-4 h-px w-full overflow-hidden bg-[#262626]">
                <div
                  className="h-full origin-left bg-[#F4F2ED] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    transform: `scaleX(${
                      (activeIndex + 1) / STORY_TIMELINE.length
                    })`,
                  }}
                />
              </div>

              <p className="mt-3 text-xs text-[#A4A19A] sm:text-sm">
                {activeEntry.role} ·{' '}
                <span className="text-[#F4F2ED]">{activeEntry.company}</span>
              </p>
            </div>

            {/* Chapter Switcher */}
            <nav aria-label="Timeline chapters" className="mt-5">
              <ol className="space-y-1.5">
                {STORY_TIMELINE.map((entry, idx) => {
                  const current = idx === activeIndex;
                  return (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => jumpToEntry(idx)}
                        className={`flex w-full cursor-pointer items-baseline justify-between gap-3 border px-3 py-2.5 text-left text-xs transition-colors sm:text-sm ${
                          current
                            ? 'border-[#3E3E3E] bg-[#0B0B0B] text-[#F4F2ED]'
                            : 'border-transparent text-[#9A9790] hover:border-[#242424] hover:text-[#F4F2ED]'
                        }`}
                      >
                        <span className="flex min-w-0 items-baseline gap-2.5">
                          <span
                            className={`font-mono-tech shrink-0 text-[11px] tabular-nums ${
                              current ? 'text-[#F4F2ED]' : 'text-[#8A8882]'
                            }`}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="truncate font-medium">
                            {entry.company}
                          </span>
                        </span>
                        <span className="font-mono-tech hidden shrink-0 text-[10.5px] whitespace-nowrap text-[#8E8B84] tabular-nums sm:inline">
                          {entry.dateRange}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>

            {/* CV & Page Controls */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenResume}
                className="font-mono-tech flex w-full cursor-pointer items-center justify-center gap-2 bg-[#F4F2ED] px-4 py-2.5 text-[10.5px] font-medium tracking-[0.13em] text-black uppercase transition-opacity hover:opacity-90 sm:w-auto sm:justify-start"
              >
                <FileText className="h-3.5 w-3.5" />
                VIEW FULL CV / RESUME
              </button>
              <div className="flex flex-1 gap-2.5 sm:flex-initial">
                <button
                  type="button"
                  onClick={() => onNavigatePage(1)}
                  className="font-mono-tech flex flex-1 cursor-pointer items-center justify-center gap-1 border border-[#2C2C2C] px-3 py-2.5 text-[10px] tracking-[0.13em] text-[#B8B5AE] uppercase hover:border-[#F4F2ED] hover:text-white sm:flex-initial"
                >
                  <ArrowUp className="h-3 w-3" /> WORK
                </button>
                <button
                  type="button"
                  onClick={() => onNavigatePage(3)}
                  className="font-mono-tech flex flex-1 cursor-pointer items-center justify-center gap-1 border border-[#2C2C2C] px-3 py-2.5 text-[10px] tracking-[0.13em] text-[#B8B5AE] uppercase hover:border-[#F4F2ED] hover:text-white sm:flex-initial"
                >
                  CRAFT <ArrowDown className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Chronological Story Cards */}
        <div className="min-w-0 space-y-6 pb-20 lg:col-span-7 lg:space-y-8">
          {STORY_TIMELINE.map((entry, index) => {
            const current = index === activeIndex;
            return (
              <article
                key={entry.id}
                ref={(node) => {
                  entryRefs.current[index] = node;
                }}
                onClick={() => setActiveIndex(index)}
                className={`cursor-pointer border p-6 transition-colors duration-300 md:p-8 ${
                  current
                    ? 'border-[#F4F2ED]/60 bg-[#0A0A0A]'
                    : 'border-[#242424] bg-[#050505] hover:border-[#424242]'
                }`}
              >
                <div className="font-mono-tech flex flex-wrap items-baseline justify-between gap-2 text-[11px] text-[#9A9790]">
                  <span className="font-medium text-[#F4F2ED] tabular-nums">
                    {entry.dateRange}
                  </span>
                  <span className="tabular-nums uppercase">
                    {String(index + 1).padStart(2, '0')} /{' '}
                    {String(STORY_TIMELINE.length).padStart(2, '0')} ·{' '}
                    {entry.location}
                  </span>
                </div>

                <h3 className="font-bodoni mt-3 text-2xl font-bold tracking-tight text-[#F4F2ED] md:text-3xl">
                  {entry.role}
                </h3>
                <p className="mt-1 text-xs text-[#B5B2AA] sm:text-sm">
                  {entry.company}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-[#1D1D1D] pt-4 text-sm leading-relaxed text-[#CFCBC2]">
                  {entry.bullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#F4F2ED]"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
