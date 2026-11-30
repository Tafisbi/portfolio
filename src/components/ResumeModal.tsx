import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Download, ExternalLink, Mail, Phone, Printer, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { trackEvent } from '../utils/analytics';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
  onOpenContact: () => void;
}

export function ResumeModal({ open, onClose, onOpenContact }: ResumeModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const handlePrint = () => {
    trackEvent('resume_printed');
    window.print();
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-title"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.1 : 0.25 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            onClose();
          }
        }}
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-md sm:p-6"
      >
        <motion.div
          initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 14 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#ededed]/10 bg-[#1c1a18] p-5 sm:p-9"
        >
          {/* Top Actions */}
          <div className="flex items-center justify-between border-b border-[#ededed]/8 pb-4 print:hidden">
            <span className="font-mono text-xs font-medium text-[#FF5A36]">
              Curriculum Vitae · Tafhimul Islam Tahabi
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#ededed]/12 bg-[#141415] px-3 text-xs font-medium text-[#ededed] transition-colors hover:border-[#FF5A36] hover:text-[#FF5A36]"
                title="Print or Save as PDF"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print / Save PDF</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close resume modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#ededed]/12 text-[#ededed] transition-colors hover:border-[#FF5A36] hover:text-[#FF5A36]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Printable Resume Body */}
          <div className="mt-6 text-[#ededed]">
            {/* Header info */}
            <div className="border-b border-[#ededed]/10 pb-6">
              <h1
                id="resume-title"
                className="font-display text-2xl font-medium tracking-tight text-[#ededed] sm:text-3xl"
              >
                {PROFILE.name}
              </h1>
              <p className="mt-1 text-sm font-medium text-[#FF5A36]">
                Applied Mathematics Undergraduate · Graphic Designer · Video Editor · Linux Operations
              </p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#aaa398]">
                <span>Dhaka, Bangladesh · Remote Worldwide</span>
                <span>·</span>
                <a href={`mailto:${PROFILE.email}`} className="text-[#ededed] hover:underline">
                  {PROFILE.email}
                </a>
                <span>·</span>
                <a href={PROFILE.phoneHref} className="text-[#ededed] hover:underline">
                  {PROFILE.phone}
                </a>
                <span>·</span>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FF5A36] hover:underline"
                >
                  LinkedIn Profile ↗
                </a>
              </div>
            </div>

            {/* Profile summary */}
            <div className="mt-6">
              <h2 className="font-display text-xs font-medium tracking-wide text-[#FF5A36]">
                Executive Profile
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#aaa398] sm:text-sm">
                Undergraduate Applied Mathematics candidate at the University of Dhaka (2025–2029) uniting
                rigorous analytical problem-solving, quantitative modeling, and computational thinking with
                high-craft graphic design, video editing, and Linux server operations. Proven
                track record producing event branding for departmental programming societies and moderating
                high-traffic digital communities exceeding 500,000 members.
              </p>
            </div>

            {/* Education */}
            <div className="mt-6">
              <h2 className="font-display text-xs font-medium tracking-wide text-[#FF5A36]">
                Education
              </h2>
              <div className="mt-3 space-y-4">
                <div className="rounded-xl border border-[#ededed]/8 bg-[#141415]/70 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-1 text-xs sm:text-sm">
                    <span className="font-medium text-[#ededed]">University of Dhaka</span>
                    <span className="font-mono text-xs text-[#FF5A36]">May 2025 – May 2029</span>
                  </div>
                  <p className="text-xs font-medium text-[#aaa398]">
                    Bachelor of Science (BSc) in Applied Mathematics
                  </p>
                  <p className="mt-1 text-xs text-[#aaa398]">
                    Focus: Mathematical Modeling, Numerical Analysis, Computational Logic, Differential Equations,
                    Linear Algebra, and Algorithm Design.
                  </p>
                </div>

                <div className="rounded-xl border border-[#ededed]/8 bg-[#141415]/70 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-1 text-xs sm:text-sm">
                    <span className="font-medium text-[#ededed]">Adamjee Cantonment College</span>
                    <span className="font-mono text-xs text-[#FF5A36]">2022 – 2024</span>
                  </div>
                  <p className="text-xs font-medium text-[#aaa398]">
                    Higher Secondary Certificate (HSC) — Science Curriculum
                  </p>
                  <p className="mt-1 text-xs text-[#aaa398]">
                    Methodical problem-solving and foundational quantitative discipline combined with self-taught
                    digital design and video production suites.
                  </p>
                </div>
              </div>
            </div>

            {/* Experience & Leadership */}
            <div className="mt-6">
              <h2 className="font-display text-xs font-medium tracking-wide text-[#FF5A36]">
                Experience &amp; Leadership
              </h2>
              <div className="mt-3 space-y-4">
                <div className="rounded-xl border border-[#ededed]/8 bg-[#141415]/70 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-1 text-xs sm:text-sm">
                    <span className="font-medium text-[#ededed]">Graphic Designer</span>
                    <span className="font-mono text-xs text-[#FF5A36]">Mar 2026 – Present</span>
                  </div>
                  <p className="text-xs text-[#aaa398]">
                    Applied Mathematics Programming Society (AMPS), University of Dhaka
                  </p>
                  <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-[#aaa398]">
                    <li>
                      Design end-to-end promotional, branding, and event collateral (digital banners, posters,
                      speaker spotlights, social media assets) translating complex algorithms and math seminars
                      into clean, inviting visuals.
                    </li>
                    <li>
                      Construct modular Affinity and Canva template systems with club executives to maintain
                      strict typographic and color hierarchy across rapid multi-event schedules.
                    </li>
                  </ul>
                </div>

                <div className="rounded-xl border border-[#ededed]/8 bg-[#141415]/70 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-1 text-xs sm:text-sm">
                    <span className="font-medium text-[#ededed]">Community Moderator &amp; Operations</span>
                    <span className="font-mono text-xs text-[#FF5A36]">Mar 2019 – Oct 2021</span>
                  </div>
                  <p className="text-xs text-[#aaa398]">
                    Digital Creator Community — Gaming &amp; Esports (500,000+ Registered Members)
                  </p>
                  <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-[#aaa398]">
                    <li>
                      Safeguarded an official community of half a million fans, orchestrating live channel
                      moderation during peak livestreams to eliminate malicious raids, spam, and phishing links.
                    </li>
                    <li>
                      Configured automated bot filtering rulesets (AutoMod, webhooks) and managed multi-tiered
                      role permission hierarchies to expedite dispute and appeal resolutions.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Skills Matrix */}
            <div className="mt-6">
              <h2 className="font-display text-xs font-medium tracking-wide text-[#FF5A36]">
                Skills &amp; Technical Competencies
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#ededed]/8 bg-[#141415]/70 p-3.5 text-xs">
                  <span className="font-medium text-[#FF5A36]">Visual &amp; Graphic Design</span>
                  <p className="mt-1 text-[#aaa398]">
                    Adobe Illustrator, Photoshop, Affinity Designer, Canva, Print Production, Brand Guidelines,
                    Vector Asset Packaging, Typographic Hierarchy.
                  </p>
                </div>

                <div className="rounded-xl border border-[#ededed]/8 bg-[#141415]/70 p-3.5 text-xs">
                  <span className="font-medium text-[#FF5A36]">Applied Mathematics &amp; Modeling</span>
                  <p className="mt-1 text-[#aaa398]">
                    Quantitative Modeling, Analytical Problem Decomposition, Computational Thinking,
                    Structured Technical Communication.
                  </p>
                </div>

                <div className="rounded-xl border border-[#ededed]/8 bg-[#141415]/70 p-3.5 text-xs">
                  <span className="font-medium text-[#FF5A36]">Video Editing &amp; Storytelling</span>
                  <p className="mt-1 text-[#aaa398]">
                    DaVinci Resolve Studio, Beat-Synced Event Promos, Short-Form Narrative Reels,
                    Collage Motion Cuts, Audio Sync, Multi-Platform Social Export.
                  </p>
                </div>

                <div className="rounded-xl border border-[#ededed]/8 bg-[#141415]/70 p-3.5 text-xs">
                  <span className="font-medium text-[#FF5A36]">Linux &amp; Systems Operations</span>
                  <p className="mt-1 text-[#aaa398]">
                    Ubuntu 26.04 Self-Hosting, AdGuard Home DNS Filtering, Jellyfin Media Automation,
                    Minecraft Server Hosting, AutoMod, Discord Webhooks &amp; Role Architecture.
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#ededed]/10 pt-5 print:hidden">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenContact();
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FF5A36] px-5 py-2.5 text-xs font-medium text-[#141415] transition-colors hover:bg-[#FF7050] sm:text-sm"
              >
                <Mail className="h-4 w-4" />
                <span>Get in touch directly</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#aaa398] hover:text-[#FF5A36]"
              >
                <Printer className="h-4 w-4" />
                <span>Save a copy (PDF)</span>
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
