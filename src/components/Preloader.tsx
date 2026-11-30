import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { trackEvent } from '../utils/analytics';

interface PreloaderProps {
  visible: boolean;
  onEnter: () => void;
}

export function Preloader({ visible, onEnter }: PreloaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(prefersReducedMotion ? 100 : 0);
  const [ready, setReady] = useState(Boolean(prefersReducedMotion));

  useEffect(() => {
    if (!visible) return;

    if (prefersReducedMotion) {
      setProgress(100);
      setReady(true);
      return;
    }

    let rafId = 0;
    const durationMs = 1350;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Cubic ease-out for crisp acceleration and tactile arrival at 100%
      const eased = 1 - Math.pow(1 - t, 3);
      const nextValue = Math.round(eased * 100);
      setProgress(nextValue);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setReady(true);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [visible, prefersReducedMotion]);

  const handleEnter = () => {
    trackEvent('preloader_entered');
    onEnter();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Opening portfolio"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: prefersReducedMotion ? 0.15 : 0.55, ease: [0.16, 1, 0.3, 1] },
          }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#141415] px-5 py-6 sm:px-12 sm:py-10"
        >
          {/* Top bar */}
          <div className="flex items-center justify-between text-xs text-[#aaa398] sm:text-sm">
            <span className="font-display font-medium tracking-tight text-[#ededed]">
              {PROFILE.name}
            </span>
            <span className="font-mono text-[11px] tabular-nums sm:text-xs">
              {PROFILE.locationNote}
            </span>
          </div>

          {/* Center counter & Enter CTA */}
          <div className="mx-auto flex w-full max-w-2xl flex-col items-center text-center">
            <p className="text-xs font-medium text-[#aaa398] sm:text-sm">
              Opening up the work
            </p>

            <div
              aria-live="polite"
              className="mt-3 font-display text-[3.75rem] leading-none font-medium tracking-tight text-[#ededed] tabular-nums sm:mt-4 sm:text-[clamp(4.5rem,14vw,9.5rem)]"
            >
              {String(progress).padStart(2, '0')}
              <span className="text-[#FF5A36]">%</span>
            </div>

            {/* Subtle architectural progress hairline */}
            <div className="mt-6 h-px w-full max-w-[220px] overflow-hidden bg-[#ededed]/12 sm:mt-8 sm:max-w-sm">
              <motion.div
                className="h-full origin-left bg-[#FF5A36]"
                style={{ scaleX: progress / 100 }}
                transition={{ duration: 0.08, ease: 'linear' }}
              />
            </div>

            <div className="mt-7 min-h-[48px] sm:mt-10 sm:min-h-[56px]">
              <motion.button
                type="button"
                onClick={handleEnter}
                disabled={!ready}
                initial={{ opacity: 0, y: 8 }}
                animate={{
                  opacity: ready ? 1 : 0.35,
                  y: ready ? 0 : 4,
                }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="group inline-flex min-h-[44px] items-center gap-2.5 rounded-lg bg-[#FF5A36] px-5 py-2.5 text-[13px] font-medium text-[#141415] transition-colors hover:bg-[#FF7050] disabled:cursor-wait whitespace-nowrap sm:gap-3 sm:px-7 sm:py-3.5 sm:text-sm"
              >
                <span>Click to enter</span>
                <ArrowRight
                  className="h-4 w-4"
                  aria-hidden="true"
                />
              </motion.button>
            </div>
          </div>

          {/* Bottom note */}
          <div className="flex items-center justify-between gap-3 text-[11px] text-[#aaa398] sm:text-xs">
            <span>Applied Math · Graphic Design · Video · Linux</span>
            <span className="font-mono tabular-nums">Dhaka · 2019 – 2026</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
