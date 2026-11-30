import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { AbilityCard } from './AbilityCard';
import { trackEvent } from '../utils/analytics';

interface HeroProps {
  onOpenContact: () => void;
  onOpenResume?: () => void;
}

export function Hero({ onOpenContact, onOpenResume }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const roles = PROFILE.rotatingRoles;
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 3200);
    return () => window.clearInterval(interval);
  }, [roles.length]);

  const scrollToSkills = () => {
    trackEvent('hero_see_work_clicked');
    const el = document.getElementById('skills-wall');
    el?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto max-w-[1380px] px-4 pt-8 pb-12 sm:px-8 sm:pt-16 sm:pb-20 lg:px-12 lg:pt-24 lg:pb-28"
    >
      <div className="grid items-center gap-10 sm:gap-14 lg:grid-cols-12 lg:gap-12">
        {/* Left: Headline, role, lead & buttons */}
        <motion.div
          initial={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <h1
            id="hero-heading"
            className="font-display text-3xl font-medium tracking-tight text-[#ededed] sm:text-5xl lg:text-6xl"
          >
            <span>Hi, I&apos;m {PROFILE.name}.</span>
            <span className="mt-1 block text-2xl sm:text-4xl lg:text-5xl text-[#aaa398]">
              I am{' '}
              <span className="inline-block relative">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={roles[roleIndex]}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="inline-block"
                  >
                    <span className="text-[#aaa398]">
                      {/^[aeiou]/i.test(roles[roleIndex]) ? 'an' : 'a'}{' '}
                    </span>
                    <span className="text-[#FF5A36]">{roles[roleIndex]}</span>
                  </motion.span>
                </AnimatePresence>
              </span>
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#aaa398] sm:mt-6 sm:text-base">
            Applied Mathematics undergraduate at the University of Dhaka bridging
            rigorous problem-solving with graphic design, video editing, and
            Linux server workflows—translating abstract ideas into clean,
            visually compelling work.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-10 sm:gap-4">
            <button
              type="button"
              onClick={() => {
                trackEvent('hero_hire_me_clicked');
                onOpenContact();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FF5A36] px-5 py-2.5 text-xs font-medium text-[#141415] transition-colors hover:bg-[#FF7050] whitespace-nowrap sm:min-h-[48px] sm:px-6 sm:py-3 sm:text-sm"
            >
              <span>Hire me</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={scrollToSkills}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#ededed]/12 bg-[#1c1a18] px-5 py-2.5 text-xs font-medium text-[#ededed] transition-colors hover:border-[#ededed]/25 hover:bg-[#262421] whitespace-nowrap sm:min-h-[48px] sm:px-6 sm:py-3 sm:text-sm"
            >
              <span>See my work</span>
            </button>

            {onOpenResume && (
              <button
                type="button"
                onClick={() => {
                  trackEvent('hero_resume_clicked');
                  onOpenResume();
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#ededed]/8 bg-transparent px-4 py-2.5 text-xs font-medium text-[#aaa398] transition-colors hover:border-[#ededed]/20 hover:text-[#ededed] whitespace-nowrap sm:min-h-[48px] sm:px-5 sm:py-3 sm:text-sm"
              >
                <span>Curriculum Vitae</span>
              </button>
            )}
          </div>
        </motion.div>

        {/* Right: Interactive 3D Ability Card */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <AbilityCard />
          <p className="mt-3 text-center text-[11px] text-[#8a847a] lg:text-right">
            Click card to flip
          </p>
        </motion.div>
      </div>

      {/* Full-width status strip */}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[#ededed]/8 pt-5 text-xs text-[#aaa398] sm:mt-16 sm:gap-4 sm:pt-6">
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <span className="font-medium text-[#ededed]">{PROFILE.availability}</span>
          <span aria-hidden="true" className="text-[#8a847a]">·</span>
          <span>{PROFILE.locationNote}</span>
        </div>

        <button
          type="button"
          onClick={scrollToSkills}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#ededed] transition-colors hover:text-[#FF5A36] whitespace-nowrap sm:gap-2 sm:text-sm"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="h-3.5 w-3.5 text-[#FF5A36]" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
