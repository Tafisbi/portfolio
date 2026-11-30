import { type MouseEvent, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { RotateCw } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { ImageWithFallback } from './ImageWithFallback';
import { trackEvent } from '../utils/analytics';

export function AbilityCard() {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLButtonElement>(null);
  const [flipped, setFlipped] = useState(false);

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);

  const rotateX = useSpring(rotateXRaw, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 260, damping: 24 });

  const handleMouseMove = (event: MouseEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = (event.clientX - rect.left) / rect.width;
    const yPct = (event.clientY - rect.top) / rect.height;

    rotateXRaw.set((0.5 - yPct) * 12);
    rotateYRaw.set((xPct - 0.5) * 14);
  };

  const handleMouseLeave = () => {
    rotateXRaw.set(0);
    rotateYRaw.set(0);
  };

  const handleFlip = () => {
    const nextFlipped = !flipped;
    setFlipped(nextFlipped);
    trackEvent('ability_card_flipped', { side: nextFlipped ? 'back' : 'front' });
  };

  return (
    <div className="perspective-1200 relative mx-auto w-full max-w-[336px] sm:max-w-[360px] lg:ml-auto lg:mr-0 lg:max-w-[400px]">
      <motion.button
        ref={cardRef}
        type="button"
        onClick={handleFlip}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-pressed={flipped}
        aria-label={
          flipped
            ? 'Ability card back showing full skill stack. Click to flip to front.'
            : 'Interactive ability card listing skills. Click to flip for full stack details.'
        }
        data-cursor-label="Flip"
        style={{
          rotateX: prefersReducedMotion ? 0 : rotateX,
          rotateY: prefersReducedMotion ? 0 : rotateY,
        }}
        className="preserve-3d group relative block w-full cursor-pointer text-left focus-visible:outline-none"
      >
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.45,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="preserve-3d relative aspect-[3/4.45] w-full rounded-xl sm:aspect-[3/4.2]"
        >
          {/* FRONT FACE */}
          <div className="backface-hidden absolute inset-0 flex flex-col overflow-hidden rounded-xl border border-[#ededed]/10 bg-[#1c1a18] p-4 sm:p-5">
            {/* Top card header */}
            <div className="flex items-center justify-between text-xs text-[#aaa398]">
              <span className="font-medium text-[#ededed]">
                {PROFILE.abilityCard.edition}
              </span>
              <span className="font-mono tabular-nums">
                {PROFILE.abilityCard.yearsActive}
              </span>
            </div>

            {/* Editorial portrait frame */}
            <div className="relative mt-3 flex-1 overflow-hidden rounded-lg border border-[#ededed]/8 bg-[#141415] sm:mt-4">
              <ImageWithFallback
                src={PROFILE.portraitImage}
                alt={PROFILE.portraitAlt}
                fallbackTitle={PROFILE.name}
                priority
                className="h-full w-full object-cover object-[50%_72%] sm:object-[50%_75%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#141415]/90 via-[#141415]/20 to-transparent"
              />
              <div className="absolute right-3.5 bottom-3 left-3.5 flex items-end justify-between gap-2.5 sm:right-4 sm:bottom-3.5 sm:left-4 sm:gap-3">
                <div className="min-w-0">
                  <p className="font-display text-base leading-tight font-medium tracking-tight text-[#ededed] sm:text-lg">
                    {PROFILE.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#aaa398]">
                    {PROFILE.abilityCard.focus}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#FF5A36]">
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Flip</span>
                </span>
              </div>
            </div>

            {/* Skill lines */}
            <dl className="mt-3.5 divide-y divide-[#ededed]/8 sm:mt-4">
              {PROFILE.abilityCard.frontDisciplines.map((item) => (
                <div
                  key={item.label}
                  className="flex items-baseline justify-between gap-2 py-2 first:pt-1 last:pb-0 sm:gap-3 sm:py-2.5"
                >
                  <dt className="shrink-0 text-xs font-medium text-[#ededed]">
                    {item.label}
                  </dt>
                  <dd className="truncate text-right text-[11px] text-[#aaa398] sm:text-xs">
                    {item.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* BACK FACE */}
          <div
            style={{ transform: 'rotateY(180deg)' }}
            className="backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-xl border border-[#FF5A36]/30 bg-[#1c1a18] p-4 sm:p-6"
          >
            <div>
              <div className="flex items-center justify-between text-[11px] text-[#aaa398] sm:text-xs">
                <span className="font-medium text-[#FF5A36]">Core Capabilities</span>
                <span className="inline-flex items-center gap-1 text-[#ededed] sm:gap-1.5">
                  <RotateCw className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span>Front</span>
                </span>
              </div>

              <h2 className="mt-3 font-display text-[17px] leading-snug font-medium tracking-tight text-[#ededed] sm:mt-5 sm:text-xl">
                {PROFILE.abilityCard.backHeadline}
              </h2>

              <p className="mt-2 text-xs leading-relaxed text-[#aaa398] sm:mt-3 sm:text-sm">
                {PROFILE.abilityCard.backBio}
              </p>

              <div className="mt-3.5 border-t border-[#ededed]/8 pt-3 sm:mt-5 sm:pt-4">
                <p className="text-[11px] font-medium text-[#aaa398] sm:text-xs">
                  Daily toolset
                </p>
                <ul className="mt-2 space-y-1.5 sm:mt-2.5 sm:space-y-2">
                  {PROFILE.abilityCard.backStack.map((tool, index) => (
                    <li
                      key={tool}
                      className="flex items-baseline gap-2.5 text-xs text-[#ededed] sm:gap-3 sm:text-sm"
                    >
                      <span className="font-mono text-[10px] text-[#FF5A36] tabular-nums sm:text-xs">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{tool}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#ededed]/8 pt-2.5 text-[11px] text-[#8a847a] sm:pt-4 sm:text-xs">
              <span>{PROFILE.abilityCard.backFooter}</span>
              <span className="font-mono text-[#ededed] tabular-nums">2026</span>
            </div>
          </div>
        </motion.div>
      </motion.button>
    </div>
  );
}
