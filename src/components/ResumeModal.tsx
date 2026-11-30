import React, { useEffect } from 'react';
import { Download, Mail, Printer, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioItems';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
  onOpenHireMe: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({
  open,
  onClose,
  onOpenHireMe,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-3 backdrop-blur-md md:p-6"
      onClick={onClose}
    >
      <div
        className="deck-scroll relative max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-[#2A2A2A] bg-[#070707] p-6 md:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E1E1E] pb-4 print:hidden">
          <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[#F4F2ED] uppercase">
            CURRICULUM VITAE · {PROFILE.name}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={PROFILE.cvPdfUrl}
              download="Tafhimul_Islam_Tahabi_CV.pdf"
              className="font-mono-tech inline-flex items-center gap-1.5 border border-[#282828] bg-black px-3 py-1.5 text-[10.5px] tracking-[0.12em] text-[#F4F2ED] uppercase transition-colors hover:border-[#F4F2ED]"
            >
              <Download className="h-3.5 w-3.5" />
              DOWNLOAD PDF
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="font-mono-tech inline-flex cursor-pointer items-center gap-1.5 border border-[#282828] bg-black px-3 py-1.5 text-[10.5px] tracking-[0.12em] text-[#F4F2ED] uppercase transition-colors hover:border-[#F4F2ED]"
            >
              <Printer className="h-3.5 w-3.5" />
              PRINT
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close CV modal"
              className="cursor-pointer border border-[#282828] p-1.5 text-[#9A9790] transition-colors hover:border-[#F4F2ED] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* CV Content */}
        <div className="mt-7 space-y-7">
          <div className="border-b border-[#1E1E1E] pb-6">
            <h2
              id="resume-modal-title"
              className="font-bodoni text-3xl font-bold text-[#F4F2ED] md:text-5xl"
            >
              {PROFILE.name}
            </h2>
            <p className="font-mono-tech mt-2 text-[11px] tracking-[0.14em] text-[#F4F2ED] uppercase">
              Applied Mathematics Undergraduate · Graphic Designer · Video
              Editor · Linux Operations
            </p>
            <div className="font-mono-tech mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-[#9A9790]">
              <span>{PROFILE.locationNote}</span>
              <span>·</span>
              <a
                href={`mailto:${PROFILE.email}`}
                className="text-[#F4F2ED] hover:underline"
              >
                {PROFILE.email}
              </a>
              <span>·</span>
              <a
                href={PROFILE.phoneHref}
                className="text-[#F4F2ED] hover:underline"
              >
                {PROFILE.phone}
              </a>
              <span>·</span>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="text-[#F4F2ED] hover:underline"
              >
                LinkedIn &#8599;
              </a>
            </div>
          </div>

          {/* Executive Profile */}
          <div>
            <h3 className="font-mono-tech text-[11px] tracking-[0.16em] text-[#F4F2ED] uppercase">
              Executive Profile
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#B5B2AA]">
              Undergraduate Applied Mathematics candidate at the University of
              Dhaka (2025–2029) uniting rigorous analytical problem-solving,
              quantitative modeling, and computational thinking with high-craft
              graphic design, video editing, and Linux server operations. Proven
              track record producing event branding for departmental programming
              societies and moderating high-traffic digital communities
              exceeding 500,000 members.
            </p>
          </div>

          {/* Education */}
          <div>
            <h3 className="font-mono-tech mb-3 text-[11px] tracking-[0.16em] text-[#F4F2ED] uppercase">
              Education
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="border border-[#1E1E1E] bg-[#0B0B0B] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-bodoni text-xl font-bold text-[#F4F2ED]">
                    University of Dhaka
                  </span>
                  <span className="font-mono-tech text-[10.5px] text-[#F4F2ED]">
                    May 2025 – May 2029
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-[#D6D3CB]">
                  Bachelor of Science (BSc) in Applied Mathematics
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#8E8B84]">
                  Focus: Mathematical Modeling, Numerical Analysis,
                  Computational Logic, Differential Equations, Linear Algebra,
                  and Algorithm Design.
                </p>
              </div>

              <div className="border border-[#1E1E1E] bg-[#0B0B0B] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-bodoni text-xl font-bold text-[#F4F2ED]">
                    Adamjee Cantonment College
                  </span>
                  <span className="font-mono-tech text-[10.5px] text-[#F4F2ED]">
                    2022 – 2024
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-[#D6D3CB]">
                  Higher Secondary Certificate (HSC) — Science Curriculum
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#8E8B84]">
                  Methodical problem-solving and foundational quantitative
                  discipline combined with self-taught digital design and video
                  production suites.
                </p>
              </div>
            </div>
          </div>

          {/* Experience & Leadership */}
          <div>
            <h3 className="font-mono-tech mb-3 text-[11px] tracking-[0.16em] text-[#F4F2ED] uppercase">
              Experience &amp; Leadership
            </h3>
            <div className="space-y-4">
              <div className="border border-[#1E1E1E] bg-[#0B0B0B] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-bodoni text-xl font-bold text-[#F4F2ED]">
                    Graphic Designer
                  </span>
                  <span className="font-mono-tech text-[10.5px] text-[#F4F2ED]">
                    Mar 2026 – Present
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#9A9790]">
                  Applied Mathematics Programming Society (AMPS), University of
                  Dhaka
                </p>
                <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#B5B2AA]">
                  <li>
                    • Design end-to-end promotional, branding, and event
                    collateral (digital banners, posters, speaker spotlights,
                    social media assets) translating complex algorithms and math
                    seminars into clean, inviting visuals.
                  </li>
                  <li>
                    • Construct modular Affinity and Canva template systems with
                    club executives to maintain strict typographic and color
                    hierarchy across rapid multi-event schedules.
                  </li>
                </ul>
              </div>

              <div className="border border-[#1E1E1E] bg-[#0B0B0B] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-bodoni text-xl font-bold text-[#F4F2ED]">
                    Community Moderator &amp; Operations
                  </span>
                  <span className="font-mono-tech text-[10.5px] text-[#F4F2ED]">
                    Mar 2019 – Oct 2021
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#9A9790]">
                  Digital Creator Community — Gaming &amp; Esports (500,000+
                  Registered Members)
                </p>
                <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#B5B2AA]">
                  <li>
                    • Safeguarded an official community of half a million fans,
                    orchestrating live channel moderation during peak
                    livestreams to eliminate malicious raids, spam, and phishing
                    links.
                  </li>
                  <li>
                    • Configured automated bot filtering rulesets (AutoMod,
                    webhooks) and managed multi-tiered role permission
                    hierarchies to expedite dispute and appeal resolutions.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Skills Matrix */}
          <div>
            <h3 className="font-mono-tech mb-3 text-[11px] tracking-[0.16em] text-[#F4F2ED] uppercase">
              Skills &amp; Technical Competencies
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="border border-[#1E1E1E] bg-[#0B0B0B] p-4">
                <p className="font-mono-tech text-[10.5px] text-[#F4F2ED] uppercase">
                  Visual &amp; Graphic Design
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9A9790]">
                  Adobe Illustrator, Photoshop, Affinity Designer, Canva, Print
                  Production, Brand Guidelines, Vector Asset Packaging,
                  Typographic Hierarchy.
                </p>
              </div>
              <div className="border border-[#1E1E1E] bg-[#0B0B0B] p-4">
                <p className="font-mono-tech text-[10.5px] text-[#F4F2ED] uppercase">
                  Applied Mathematics &amp; Modeling
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9A9790]">
                  Quantitative Modeling, Analytical Problem Decomposition,
                  Computational Thinking, Structured Technical Communication.
                </p>
              </div>
              <div className="border border-[#1E1E1E] bg-[#0B0B0B] p-4">
                <p className="font-mono-tech text-[10.5px] text-[#F4F2ED] uppercase">
                  Video Editing &amp; Storytelling
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9A9790]">
                  DaVinci Resolve Studio, Beat-Synced Event Promos, Short-Form
                  Narrative Reels, Collage Motion Cuts, Audio Sync,
                  Multi-Platform Export.
                </p>
              </div>
              <div className="border border-[#1E1E1E] bg-[#0B0B0B] p-4">
                <p className="font-mono-tech text-[10.5px] text-[#F4F2ED] uppercase">
                  Linux &amp; Systems Operations
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9A9790]">
                  Ubuntu 26.04 Self-Hosting, AdGuard Home DNS Filtering,
                  Jellyfin Media Automation, Minecraft Server Hosting, AutoMod,
                  Webhooks &amp; Role Architecture.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E1E1E] pt-5 print:hidden">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenHireMe();
              }}
              className="font-mono-tech inline-flex cursor-pointer items-center gap-2 bg-[#F4F2ED] px-5 py-3 text-[11px] font-medium tracking-[0.14em] text-black uppercase transition-opacity hover:opacity-90"
            >
              <Mail className="h-3.5 w-3.5" />
              HIRE ME / WRITE TO MY EMAIL &#8599;
            </button>

            <a
              href={PROFILE.cvPdfUrl}
              target="_blank"
              rel="noreferrer"
              className="font-mono-tech text-[10.5px] tracking-[0.12em] text-[#9A9790] uppercase hover:text-white"
            >
              OPEN ORIGINAL PDF IN NEW TAB &#8599;
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
