import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { PROFILE, SKILL_DOORS } from '../data/portfolioData';
import { useLocalClock } from '../hooks/useLocalClock';
import { trackEvent } from '../utils/analytics';

interface HeaderProps {
  onOpenContact: () => void;
  onOpenResume?: () => void;
}

export function Header({ onOpenContact, onOpenResume }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const clock = useLocalClock();
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleStoryLink = () => {
    setMenuOpen(false);
    trackEvent('menu_navigate', { target: 'my-story' });
    if (location.pathname === '/') {
      const el = document.getElementById('my-story');
      el?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    } else {
      navigate('/#my-story');
    }
  };

  const handleMenuContact = () => {
    setMenuOpen(false);
    trackEvent('menu_contact_opened');
    onOpenContact();
  };

  const handleToggleMenu = () => {
    const next = !menuOpen;
    setMenuOpen(next);
    trackEvent(next ? 'menu_opened' : 'menu_closed');
  };

  const desktopLinks = [
    { label: 'Home', to: '/' },
    { label: 'Graphic Design', to: '/graphic-designer' },
    { label: 'Video Editing', to: '/video-editor' },
    { label: 'Linux & Systems', to: '/linux-systems' },
    { label: 'Applied Math', to: '/applied-math' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#141415]/82 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:h-[76px] lg:justify-center lg:gap-6 lg:px-8 xl:gap-10 xl:px-12">
          {/* Desktop (lg+): Inline primary navigation matching reference layout */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-3 lg:flex xl:gap-5"
          >
            {desktopLinks.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1.5 text-xs font-normal tracking-normal transition-colors whitespace-nowrap xl:text-sm ${
                    isActive
                      ? 'text-[#ededed]'
                      : 'text-[#aaa398] hover:text-[#ededed]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 bottom-0 left-0 h-[1.5px] rounded-full bg-[#FF5A36]"
                    />
                  )}
                </Link>
              );
            })}

            <button
              type="button"
              onClick={handleStoryLink}
              className="py-1.5 text-xs font-normal tracking-normal text-[#aaa398] transition-colors hover:text-[#ededed] whitespace-nowrap xl:text-sm"
            >
              My story
            </button>

            {onOpenResume && (
              <button
                type="button"
                onClick={() => {
                  trackEvent('header_resume_clicked');
                  onOpenResume();
                }}
                className="rounded-md border border-[#FF5A36]/30 bg-[#FF5A36]/10 px-2.5 py-1 font-sans text-xs font-normal tracking-normal text-[#FF5A36] transition-colors hover:bg-[#FF5A36] hover:text-[#141415] whitespace-nowrap xl:text-sm"
              >
                Resume
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                trackEvent('header_hire_me_clicked');
                onOpenContact();
              }}
              className="py-1.5 text-xs font-normal tracking-normal text-[#aaa398] transition-colors hover:text-[#ededed] whitespace-nowrap xl:text-sm"
            >
              Contact
            </button>
          </nav>

          {/* Tablet portrait (md to lg): Quick top-level links on left */}
          <nav
            aria-label="Tablet quick navigation"
            className="hidden items-center gap-4 md:flex lg:hidden"
          >
            <Link
              to="/"
              aria-current={location.pathname === '/' ? 'page' : undefined}
              className={`py-1 text-xs font-normal transition-colors whitespace-nowrap ${
                location.pathname === '/'
                  ? 'text-[#ededed]'
                  : 'text-[#aaa398] hover:text-[#ededed]'
              }`}
            >
              Home
            </Link>
            <button
              type="button"
              onClick={handleStoryLink}
              className="py-1 text-xs font-normal text-[#aaa398] transition-colors hover:text-[#ededed] whitespace-nowrap"
            >
              My story
            </button>
            {onOpenResume && (
              <button
                type="button"
                onClick={() => {
                  trackEvent('header_resume_clicked');
                  onOpenResume();
                }}
                className="py-1 font-sans text-xs font-normal tracking-normal text-[#FF5A36] transition-colors hover:underline whitespace-nowrap"
              >
                Resume
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                trackEvent('header_hire_me_clicked');
                onOpenContact();
              }}
              className="py-1 text-xs font-normal text-[#aaa398] transition-colors hover:text-[#ededed] whitespace-nowrap"
            >
              Contact
            </button>
          </nav>

          {/* Local Time & Availability indicator */}
          <div
            aria-label="Dhaka Local Time and Status"
            title={`Dhaka Time: ${clock.dhakaTime12h} (BST / UTC+6) — ${clock.isAvailableDhaka ? 'Available for freelance & communication' : 'Outside business hours'}`}
            className="inline-flex min-w-0 items-center gap-2 rounded-md border border-[#ededed]/8 bg-[#1c1a18] px-3 py-1.5 text-xs whitespace-nowrap sm:gap-2.5 sm:px-3.5 sm:py-1.5"
          >
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                clock.isAvailableDhaka ? 'bg-[#4cc38a]' : 'bg-[#85858b]'
              }`}
            />
            <span className="hidden text-[#8a847a] min-[1200px]:inline">Dhaka</span>
            <span className="font-mono text-[#ededed] tabular-nums">
              {clock.dhakaTime12h}
            </span>
            <span
              aria-hidden="true"
              className="h-1 w-1 shrink-0 rounded-full bg-[#8a847a]/50"
            />
            <span className="font-sans text-xs font-normal tracking-normal text-[#aaa398] sm:hidden">
              {clock.shortDate}
              <span className="hidden min-[400px]:inline">, {clock.year}</span>
            </span>
            <span className="hidden font-sans text-xs font-normal tracking-normal text-[#aaa398] sm:inline">
              {clock.longDate}
            </span>
          </div>

          {/* Mobile & Tablet (< lg): Compact Contact (mobile only) + rounded Menu pill */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 lg:hidden shrink-0">
            <button
              type="button"
              onClick={() => {
                trackEvent('header_hire_me_clicked');
                onOpenContact();
              }}
              className="inline-flex min-h-[44px] items-center rounded-md px-2.5 text-[13px] font-medium text-[#aaa398] transition-colors hover:text-[#ededed] whitespace-nowrap md:hidden"
            >
              Contact
            </button>

            <button
              type="button"
              onClick={handleToggleMenu}
              aria-expanded={menuOpen}
              aria-controls="site-menu-overlay"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#ededed]/12 bg-[#1c1a18] px-3.5 py-1.5 text-[13px] font-medium text-[#ededed] transition-colors hover:border-[#ededed]/25 hover:bg-[#262421] whitespace-nowrap sm:min-h-[40px] sm:gap-2 sm:px-4"
            >
              <Menu className="h-3.5 w-3.5 text-[#aaa398] sm:h-4 sm:w-4" aria-hidden="true" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="site-menu-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#141415] px-4 py-4 sm:px-10 sm:py-7 lg:px-12 lg:py-8"
          >
            {/* Overlay header */}
            <div className="mx-auto flex w-full max-w-[1380px] items-center justify-between gap-3 pb-3.5 sm:pb-5">
              <div className="min-w-0">
                <Link
                  to="/"
                  onClick={() => setMenuOpen(false)}
                  className="block truncate font-display text-sm font-medium tracking-tight text-[#ededed] sm:text-lg"
                >
                  {PROFILE.name}
                </Link>
                <p className="mt-0.5 text-[11px] text-[#aaa398] tabular-nums sm:hidden">
                  Local time · <span className="font-medium text-[#ededed]">{clock.time12h}</span> · {clock.longDate}
                </p>
              </div>

              <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                <span className="hidden items-center gap-2 rounded-md border border-[#ededed]/10 bg-[#1c1a18] px-3.5 py-1.5 text-xs text-[#aaa398] tabular-nums sm:inline-flex">
                  <span className="text-[#8a847a]">Local time</span>
                  <span className="font-medium text-[#ededed]">{clock.time12h}</span>
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#8a847a]" />
                  <span>{clock.longDate}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#ededed]/12 px-3.5 py-2 text-[13px] font-medium text-[#ededed] transition-colors hover:border-[#FF5A36] hover:text-[#FF5A36] sm:gap-2 sm:px-4 sm:text-sm"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>Close</span>
                </button>
              </div>
            </div>

            {/* Overlay primary links */}
            <nav
              aria-label="Primary overlay navigation"
              className="mx-auto my-5 grid w-full max-w-[1380px] gap-6 sm:my-8 sm:gap-10 lg:grid-cols-12 lg:items-end"
            >
              <ul className="space-y-0.5 sm:space-y-2 lg:col-span-8">
                {[
                  { label: 'Home', to: '/', index: '00' },
                  ...SKILL_DOORS.map((door) => ({
                    label: door.navLabel,
                    to: door.route,
                    index: door.number,
                  })),
                ].map((item, idx) => {
                  const isActive = location.pathname === item.to;
                  return (
                    <motion.li
                      key={item.to}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: prefersReducedMotion ? 0 : idx * 0.03,
                        duration: 0.28,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      <Link
                        to={item.to}
                        onClick={() => {
                          trackEvent('menu_navigate', { target: item.to });
                          setMenuOpen(false);
                        }}
                        className={`group flex min-h-[44px] items-baseline gap-3 py-1 font-display text-[1.4rem] font-medium tracking-tight transition-colors sm:gap-4 sm:py-1.5 sm:text-5xl ${
                          isActive
                            ? 'text-[#FF5A36]'
                            : 'text-[#ededed] hover:text-[#FF5A36]'
                        }`}
                      >
                        <span className="font-mono text-[11px] font-normal text-[#aaa398] tabular-nums sm:text-xs">
                          {item.index}
                        </span>
                        <span>{item.label}</span>
                      </Link>
                    </motion.li>
                  );
                })}

                <motion.li
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: prefersReducedMotion ? 0 : 0.18,
                    duration: 0.28,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <button
                    type="button"
                    onClick={handleStoryLink}
                    className="group flex min-h-[44px] items-baseline gap-3 py-1 font-display text-[1.4rem] font-medium tracking-tight text-[#ededed] transition-colors hover:text-[#FF5A36] sm:gap-4 sm:py-1.5 sm:text-5xl"
                  >
                    <span className="font-mono text-[11px] font-normal text-[#aaa398] tabular-nums sm:text-xs">
                      05
                    </span>
                    <span>My story</span>
                  </button>
                </motion.li>

                {onOpenResume && (
                  <motion.li
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: prefersReducedMotion ? 0 : 0.21,
                      duration: 0.28,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        trackEvent('menu_resume_opened');
                        onOpenResume();
                      }}
                      className="group flex min-h-[44px] items-baseline gap-3 py-1 font-display text-[1.4rem] font-medium tracking-tight text-[#ededed] transition-colors hover:text-[#FF5A36] sm:gap-4 sm:py-1.5 sm:text-5xl"
                    >
                      <span className="font-mono text-[11px] font-normal text-[#aaa398] tabular-nums sm:text-xs">
                        06
                      </span>
                      <span>Resume / CV</span>
                    </button>
                  </motion.li>
                )}

                <motion.li
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: prefersReducedMotion ? 0 : 0.24,
                    duration: 0.28,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <button
                    type="button"
                    onClick={handleMenuContact}
                    className="group flex min-h-[44px] items-baseline gap-3 py-1 font-display text-[1.4rem] font-medium tracking-tight text-[#ededed] transition-colors hover:text-[#FF5A36] sm:gap-4 sm:py-1.5 sm:text-5xl"
                  >
                    <span className="font-mono text-[11px] font-normal text-[#aaa398] tabular-nums sm:text-xs">
                      {onOpenResume ? '07' : '06'}
                    </span>
                    <span>Contact</span>
                  </button>
                </motion.li>
              </ul>

              {/* Side context column */}
              <div className="space-y-4 pt-5 sm:space-y-6 sm:pt-6 lg:col-span-4 lg:pt-0 lg:pl-10">
                <div className="space-y-1 text-xs text-[#aaa398] sm:space-y-2 sm:text-sm">
                  <p className="font-medium text-[#ededed]">{PROFILE.availability}</p>
                  <p>{PROFILE.locationNote}</p>
                  <p className="hidden font-mono text-xs tabular-nums sm:block">
                    Local time · {clock.time} · {clock.date}
                  </p>
                </div>

                <div className="space-y-2.5 sm:space-y-3">
                  <button
                    type="button"
                    onClick={handleMenuContact}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#FF5A36] px-5 py-2.5 text-[13px] font-medium text-[#141415] transition-colors hover:bg-[#FF7050] sm:px-6 sm:py-3.5 sm:text-sm"
                  >
                    <span>Start a project</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-[#aaa398] sm:text-sm">
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="underline-offset-4 transition-colors hover:text-[#ededed] hover:underline"
                    >
                      {PROFILE.email}
                    </a>
                    <a
                      href={PROFILE.phoneHref}
                      className="font-mono text-[11px] tabular-nums underline-offset-4 transition-colors hover:text-[#ededed] hover:underline sm:text-xs"
                    >
                      {PROFILE.phone}
                    </a>
                    <a
                      href={PROFILE.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="underline-offset-4 transition-colors hover:text-[#FF5A36] hover:underline"
                    >
                      {PROFILE.linkedinLabel} ↗
                    </a>
                  </div>
                </div>
              </div>
            </nav>

            {/* Bottom bar */}
            <div className="mx-auto flex w-full max-w-[1380px] items-center justify-between pt-4 text-xs text-[#aaa398] sm:pt-5">
              <span>Press Esc to close</span>
              <Link
                to="/legal"
                onClick={() => setMenuOpen(false)}
                className="transition-colors hover:text-[#ededed]"
              >
                Privacy &amp; credits
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
