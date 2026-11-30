import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';

export function CustomCursor() {
  const location = useLocation();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);

  useEffect(() => {
    setCursorLabel(null);
  }, [location.pathname]);

  const cursorX = useMotionValue(-200);
  const cursorY = useMotionValue(-200);

  // Responsive spring that trails comfortably close to the mouse cursor
  const springConfig = { damping: 26, stiffness: 360, mass: 0.25 };
  const smoothX = useSpring(cursorX, springConfig);
  const smoothY = useSpring(cursorY, springConfig);

  useEffect(() => {
    if (prefersReducedMotion) return;
    // Disable on touch devices
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      // Offset 16px to bottom-right of cursor pointer so it never covers click targets or the pointer tip
      cursorX.set(e.clientX + 16);
      cursorY.set(e.clientY + 16);

      const target = e.target as HTMLElement | null;
      if (!target) {
        setCursorLabel(null);
        return;
      }

      const labelledEl = target.closest('[data-cursor-label]') as HTMLElement | null;
      if (labelledEl) {
        const label = labelledEl.getAttribute('data-cursor-label');
        setCursorLabel(label);
      } else {
        setCursorLabel(null);
      }
    };

    const handleMouseLeave = () => {
      setCursorLabel(null);
    };

    const handleMouseDown = () => {
      setCursorLabel(null);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [prefersReducedMotion, cursorX, cursorY]);

  if (prefersReducedMotion) return null;

  return (
    <AnimatePresence>
      {cursorLabel && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed top-0 left-0 z-50 hidden md:block"
          style={{
            x: smoothX,
            y: smoothY,
          }}
        >
          <div className="flex items-center gap-1.5 rounded-md border border-[#ededed]/12 bg-[#1c1a18]/95 px-2.5 py-1 font-mono text-[11px] text-[#ededed] backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A36]" />
            <span>{cursorLabel}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
