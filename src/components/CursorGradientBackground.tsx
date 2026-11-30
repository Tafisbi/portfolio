import { useEffect, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

export function CursorGradientBackground() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [pointerActive, setPointerActive] = useState(false);

  const rawX = useMotionValue(typeof window !== 'undefined' ? window.innerWidth * 0.5 : 720);
  const rawY = useMotionValue(typeof window !== 'undefined' ? window.innerHeight * 0.35 : 320);

  // Primary ember glow follows cursor smoothly
  const primaryX = useSpring(rawX, { stiffness: 120, damping: 24, mass: 0.5 });
  const primaryY = useSpring(rawY, { stiffness: 120, damping: 24, mass: 0.5 });

  // Secondary ambient aura trails with softer inertia for organic gradient motion
  const trailX = useSpring(rawX, { stiffness: 42, damping: 22, mass: 1.1 });
  const trailY = useSpring(rawY, { stiffness: 42, damping: 22, mass: 1.1 });

  const animatedBackground = useMotionTemplate`
    radial-gradient(580px circle at ${primaryX}px ${primaryY}px, rgba(255, 90, 54, 0.17), rgba(255, 132, 86, 0.065) 40%, transparent 72%),
    radial-gradient(880px circle at ${trailX}px ${trailY}px, rgba(244, 239, 234, 0.065), rgba(255, 90, 54, 0.05) 45%, transparent 76%)
  `;

  useEffect(() => {
    if (prefersReducedMotion) return;

    const handlePointerMove = (event: PointerEvent) => {
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      setPointerActive(true);
    };

    const handlePointerLeave = () => {
      setPointerActive(false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [prefersReducedMotion, rawX, rawY]);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-500"
      style={{
        backgroundImage: prefersReducedMotion
          ? 'radial-gradient(640px circle at 50% 30%, rgba(255, 90, 54, 0.12), rgba(244, 239, 234, 0.04) 45%, transparent 74%)'
          : animatedBackground,
        opacity: prefersReducedMotion ? 0.8 : pointerActive ? 1 : 0.65,
      }}
    />
  );
}
