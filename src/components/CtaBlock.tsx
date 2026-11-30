import { useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

interface CtaBlockProps {
  onOpenContact: () => void;
  secondaryLabel?: string;
}

export function CtaBlock({
  onOpenContact,
  secondaryLabel = 'See my work',
}: CtaBlockProps) {
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSecondary = () => {
    trackEvent('cta_see_work_clicked', { from: location.pathname });
    if (location.pathname === '/') {
      const el = document.getElementById('skills-wall');
      el?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    } else {
      navigate('/#skills-wall');
    }
  };

  return (
    <section
      aria-labelledby="cta-block-heading"
      className="py-12 sm:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
        <motion.div
          initial={prefersReducedMotion ? undefined : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-xl border border-[#ededed]/8 bg-[#1c1a18] p-6 sm:p-12 lg:p-16"
        >
          <h2
            id="cta-block-heading"
            className="max-w-3xl font-display text-2xl font-medium tracking-tight text-[#ededed] sm:text-4xl lg:text-5xl"
          >
            Where analytical logic meets visual creativity.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#aaa398] sm:mt-4 sm:text-base">
            Open to internships, freelance, and collaborations. Whether you&apos;re
            looking for promotional graphic design, crisp video editing, Linux &amp;
            community operations, or an intern with a strong applied mathematics
            foundation, let&apos;s build something sharp together.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
            <button
              type="button"
              onClick={() => {
                trackEvent('cta_hire_me_clicked', { from: location.pathname });
                onOpenContact();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#FF5A36] px-5 py-2.5 text-xs font-medium text-[#141415] transition-colors hover:bg-[#FF7050] whitespace-nowrap sm:min-h-[48px] sm:px-6 sm:py-3 sm:text-sm"
            >
              <span>Hire me</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleSecondary}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#ededed]/12 bg-transparent px-5 py-2.5 text-xs font-medium text-[#ededed] transition-colors hover:border-[#ededed]/25 hover:bg-[#262421] whitespace-nowrap sm:min-h-[48px] sm:px-6 sm:py-3 sm:text-sm"
            >
              <span>{secondaryLabel}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
