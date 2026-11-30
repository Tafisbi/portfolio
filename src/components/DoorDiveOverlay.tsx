import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import type { SkillDoor } from '../data/portfolioData';
import { ImageWithFallback } from './ImageWithFallback';

export interface DoorDiveState {
  door: SkillDoor;
  rect: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
  wasHovered: boolean;
}

interface DoorDiveOverlayProps {
  diveState: DoorDiveState | null;
  onNavigate: (route: string) => void;
  onComplete: () => void;
}

export function DoorDiveOverlay({
  diveState,
  onNavigate,
  onComplete,
}: DoorDiveOverlayProps) {
  const [phase, setPhase] = useState<'diving' | 'revealing'>('diving');

  useEffect(() => {
    if (!diveState) return;
    setPhase('diving');

    const navTimer = window.setTimeout(() => {
      onNavigate(diveState.door.route);
    }, 390);

    const revealTimer = window.setTimeout(() => {
      setPhase('revealing');
    }, 420);

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, 670);

    return () => {
      window.clearTimeout(navTimer);
      window.clearTimeout(revealTimer);
      window.clearTimeout(doneTimer);
    };
  }, [diveState, onNavigate, onComplete]);

  if (!diveState) return null;

  const { door, rect, wasHovered } = diveState;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  // Keep interior inset aligned with SkillsWall's doorway casing padding
  const insetPad = rect.width >= 290 ? 10 : 8;
  const bottomPad = rect.width >= 290 ? 8 : 7;
  const leafWidth = Math.max(0, rect.width - insetPad * 2);
  const leafHeight = Math.max(0, rect.height - insetPad - bottomPad);

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'revealing' ? 0 : 1 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-0 z-50 overflow-hidden ${
        phase === 'revealing' ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Surrounding gallery dims gently into the dark studio backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.94 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 bg-[#141415]"
      />

      {/* Expanding doorway threshold aperture (keeps image sharp at native resolution) */}
      <motion.div
        initial={{
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
          borderRadius: 10,
        }}
        animate={{
          top: -12,
          left: -12,
          width: vw + 24,
          height: vh + 24,
          borderRadius: 0,
        }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: 'fixed' }}
        className="overflow-hidden border border-[#ededed]/12 bg-[#141415]"
      >
        {/* Room photograph with subtle forward parallax zoom */}
        <motion.div
          initial={{ scale: wasHovered ? 1.05 : 1 }}
          animate={{ scale: 1.12 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full"
        >
          <ImageWithFallback
            src={door.image}
            alt=""
            fallbackTitle={door.title}
            className={`h-full w-full object-cover ${door.imageScaleClass ?? ''}`}
          />
        </motion.div>

        {/* Matches SkillsWall initial gradient scrim for zero-snap frame 0 */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#141415]/92 via-[#141415]/35 to-[#141415]/15" />

        {/* Atmospheric #141415 room depth rising cleanly to greet SkillPage */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.88 }}
          transition={{ delay: 0.08, duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 bg-[#141415]"
        />

        {/* Warm threshold spill fading naturally as you step inside */}
        <motion.div
          initial={{ opacity: wasHovered ? 0.9 : 0.4 }}
          animate={{ opacity: 0.14 }}
          transition={{ duration: 0.42, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 60% 40%, rgba(255,90,54,0.26), transparent 62%)',
          }}
        />
      </motion.div>

      {/* Non-stretching 3D hinged door leaf that swings open and sweeps past the camera */}
      <div
        className="pointer-events-none fixed"
        style={{
          top: rect.top + insetPad,
          left: rect.left + insetPad,
          width: leafWidth,
          height: leafHeight,
          perspective: '1200px',
        }}
      >
        <motion.div
          initial={{
            rotateY: wasHovered ? -40 : 0,
            x: wasHovered ? -6 : 0,
            scale: 1,
            opacity: 1,
          }}
          animate={{
            rotateY: -100,
            x: -Math.min(180, rect.width * 0.65),
            scale: 1.18,
            opacity: [1, 0.92, 0],
          }}
          transition={{
            duration: 0.32,
            times: [0, 0.55, 1],
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            transformOrigin: 'left center',
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(244,239,234,0.018) 0px, rgba(244,239,234,0.018) 1px, transparent 1px, transparent 7px), linear-gradient(180deg, #292525 0%, #221E1E 52%, #1B1818 100%)',
          }}
          className="preserve-3d flex h-full w-full flex-col rounded-t-[4px] rounded-b-[1px] border border-[#ededed]/14 px-5 pt-5 pb-3.5 shadow-[16px_0_34px_rgba(0,0,0,0.68)] sm:px-6 sm:pt-6 sm:pb-4"
        >
          {/* Upper beveled panel */}
          <div className="flex flex-[1.35] rounded-[3px] border border-[#0C0A0A]/90 bg-[#181515] p-[5px] sm:p-[6px]">
            <div className="flex h-full w-full flex-col items-center justify-center rounded-[2px] border border-[#ededed]/10 bg-gradient-to-b from-[#262222] via-[#211E1E] to-[#1C1919] px-3 text-center">
              <span className="mb-3 block h-[2px] w-10 rounded-full bg-[#FF5A36]" />
              <span className="font-display text-lg leading-snug font-medium tracking-tight text-[#ededed] sm:text-[1.35rem]">
                {door.title}
              </span>
            </div>
          </div>

          <div className="h-4 shrink-0 sm:h-5" />

          {/* Lower beveled panel */}
          <div className="flex flex-[0.9] rounded-[3px] border border-[#0C0A0A]/90 bg-[#181515] p-[5px] sm:p-[6px]">
            <div className="h-full w-full rounded-[2px] border border-[#ededed]/9 bg-gradient-to-b from-[#242020] via-[#1F1C1C] to-[#1A1717]" />
          </div>

          {/* Bottom rail */}
          <div className="mt-3 h-2 w-full shrink-0 rounded-[1px] border-t border-[#ededed]/12 bg-gradient-to-r from-[#181515] via-[#2C2726] to-[#181515] sm:mt-3.5 sm:h-2.5" />
        </motion.div>
      </div>
    </motion.div>
  );
}
