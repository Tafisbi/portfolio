import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { PROFILE, SKILL_DOORS } from '../data/portfolioData';
import { useLocalClock } from '../hooks/useLocalClock';
import { trackEvent } from '../utils/analytics';

interface FooterProps {
  onOpenContact: () => void;
  onOpenResume?: () => void;
}

export function Footer({ onOpenContact, onOpenResume }: FooterProps) {
  const clock = useLocalClock();
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const handleBackToTop = () => {
    trackEvent('footer_back_to_top');
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleMyStory = () => {
    if (location.pathname === '/') {
      const el = document.getElementById('my-story');
      el?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    } else {
      navigate('/#my-story');
    }
  };

  return (
    <footer className="bg-transparent">
      <div className="mx-auto max-w-[1380px] px-4 pt-10 pb-8 sm:px-8 sm:pt-16 sm:pb-10 lg:px-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-3 lg:gap-12">
          {/* Column 1: Work */}
          <div>
            <h2 className="font-display text-xs font-medium tracking-tight text-[#ededed] sm:text-sm">
              Work
            </h2>
            <ul className="mt-3 space-y-2 text-[13px] text-[#aaa398] sm:mt-4 sm:space-y-2.5 sm:text-sm">
              {SKILL_DOORS.map((door) => (
                <li key={door.slug}>
                  <Link
                    to={door.route}
                    className="inline-block py-0.5 transition-colors hover:text-[#FF5A36]"
                  >
                    {door.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Navigate */}
          <div>
            <h2 className="font-display text-xs font-medium tracking-tight text-[#ededed] sm:text-sm">
              Navigate
            </h2>
            <ul className="mt-3 space-y-2 text-[13px] text-[#aaa398] sm:mt-4 sm:space-y-2.5 sm:text-sm">
              <li>
                <Link
                  to="/"
                  className="inline-block py-0.5 transition-colors hover:text-[#FF5A36]"
                >
                  Home
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleMyStory}
                  className="py-0.5 transition-colors hover:text-[#FF5A36]"
                >
                  My story
                </button>
              </li>
              <li>
                <a
                  href="/#all-projects-explorer"
                  className="inline-block py-0.5 transition-colors hover:text-[#FF5A36]"
                >
                  All Projects
                </a>
              </li>
              <li>
                <a
                  href="/#logic-design-lab"
                  className="inline-block py-0.5 transition-colors hover:text-[#FF5A36]"
                >
                  Logic &amp; Design Lab
                </a>
              </li>
              {onOpenResume && (
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      trackEvent('footer_resume_clicked');
                      onOpenResume();
                    }}
                    className="py-0.5 text-[#FF5A36] transition-colors hover:underline"
                  >
                    Curriculum Vitae
                  </button>
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    trackEvent('footer_contact_clicked');
                    onOpenContact();
                  }}
                  className="py-0.5 transition-colors hover:text-[#FF5A36]"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Status & Connect */}
          <div className="col-span-2 lg:col-span-1">
            <h2 className="font-display text-xs font-medium tracking-tight text-[#ededed] sm:text-sm">
              Status &amp; Connect
            </h2>
            <dl className="mt-3 space-y-2 text-[13px] text-[#aaa398] sm:mt-4 sm:space-y-2.5 sm:text-sm">
              <div className="flex items-baseline justify-between gap-4 pb-1 sm:pb-1.5">
                <dt>Availability</dt>
                <dd className="text-right font-medium text-[#ededed]">{PROFILE.availability}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 pb-1 sm:pb-1.5">
                <dt>Location</dt>
                <dd className="text-right text-[#ededed]">{PROFILE.locationNote}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 pb-1 sm:pb-1.5">
                <dt>Direct</dt>
                <dd className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-xs">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="text-[#ededed] transition-colors hover:text-[#FF5A36]"
                  >
                    {PROFILE.email}
                  </a>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-[#FF5A36] transition-colors hover:text-[#FF7050]"
                  >
                    {PROFILE.linkedinLabel} ↗
                  </a>
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 pb-1 sm:pb-1.5">
                <dt>Mobile</dt>
                <dd className="font-mono text-xs text-[#ededed] tabular-nums">
                  <a
                    href={PROFILE.phoneHref}
                    className="transition-colors hover:text-[#FF5A36]"
                  >
                    {PROFILE.phone}
                  </a>
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 pt-0.5">
                <dt>Local time</dt>
                <dd className="font-mono text-xs text-[#ededed] tabular-nums">
                  {clock.time} · {clock.date}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Bottom row */}
        <div className="mt-9 flex flex-col items-start justify-between gap-3 pt-5 text-xs text-[#aaa398] sm:mt-14 sm:flex-row sm:items-center sm:gap-4 sm:pt-6">
          <p>© {new Date().getFullYear()} {PROFILE.name}. All rights reserved.</p>

          <div className="flex items-center gap-5 sm:gap-6">
            <Link
              to="/legal"
              className="py-1 transition-colors hover:text-[#ededed]"
            >
              Privacy &amp; credits
            </Link>
            <button
              type="button"
              onClick={handleBackToTop}
              className="py-1 font-medium text-[#ededed] transition-colors hover:text-[#FF5A36] whitespace-nowrap"
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
