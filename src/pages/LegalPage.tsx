import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface LegalPageProps {
  onOpenContact: () => void;
}

export function LegalPage({ onOpenContact }: LegalPageProps) {
  return (
    <section className="mx-auto max-w-[920px] px-4 pt-6 pb-16 sm:px-8 sm:pt-14 sm:pb-24">
      <Link
        to="/"
        className="inline-flex min-h-[40px] items-center gap-2 text-xs text-[#aaa398] transition-colors hover:text-[#FF5A36] sm:text-sm"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to home</span>
      </Link>

      <h1 className="mt-4 font-display text-3xl font-medium tracking-tight text-[#ededed] sm:mt-8 sm:text-5xl">
        Privacy &amp; credits
      </h1>
      <p className="mt-2.5 text-xs leading-relaxed text-[#aaa398] sm:mt-4 sm:text-base">
        Last updated November 2026 · Operated by {PROFILE.name} ({PROFILE.email})
      </p>

      <div className="mt-8 space-y-7 pt-4 text-[13px] leading-relaxed text-[#ededed]/85 sm:mt-12 sm:space-y-10 sm:pt-6 sm:text-base">
        <section>
          <h2 className="font-display text-lg font-medium text-[#ededed] sm:text-xl">
            1. Privacy &amp; Inquiries
          </h2>
          <p className="mt-2 text-[#aaa398] sm:mt-3">
            This portfolio does not run user accounts, third-party ad trackers, or
            server-side contact databases. When you complete the 5-step contact form,
            your answers are composed locally in your browser into a{' '}
            <code className="font-mono text-xs text-[#ededed]">mailto:</code> draft
            addressed to {PROFILE.email}. Nothing is transmitted until you send the
            email from your own mail client.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-medium text-[#ededed] sm:text-xl">
            2. Analytics &amp; Engagement Measurement
          </h2>
          <p className="mt-2 text-[#aaa398] sm:mt-3">
            When configured with a Google Analytics 4 measurement ID, this site uses
            IP-anonymized page-view and interaction events strictly to understand which
            disciplines and case studies visitors explore most. No personally
            identifiable information from the contact wizard is ever sent to analytics.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-medium text-[#ededed] sm:text-xl">
            3. Colophon &amp; Credits
          </h2>
          <dl className="mt-3 divide-y divide-[#ededed]/8 rounded-xl border border-[#ededed]/10 bg-[#1c1a18] px-4 py-1.5 text-[13px] sm:mt-4 sm:px-5 sm:py-2 sm:text-sm">
            <div className="flex flex-wrap justify-between gap-2 py-2.5 sm:py-3">
              <dt className="text-[#aaa398]">Display typeface</dt>
              <dd className="text-[#ededed]">Bricolage Grotesque</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2 py-2.5 sm:py-3">
              <dt className="text-[#aaa398]">Body &amp; tabular faces</dt>
              <dd className="text-[#ededed]">Plus Jakarta Sans · JetBrains Mono</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2 py-2.5 sm:py-3">
              <dt className="text-[#aaa398]">Engineering stack</dt>
              <dd className="text-[#ededed]">React · Vite · Tailwind CSS · Motion</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2 py-2.5 sm:py-3">
              <dt className="text-[#aaa398]">Accessibility</dt>
              <dd className="text-[#ededed]">
                Keyboard navigable · Reduced-motion aware · WCAG AA contrast
              </dd>
            </div>
          </dl>
        </section>

        <section className="pt-4 sm:pt-6">
          <p className="text-xs text-[#aaa398] sm:text-sm">
            Questions about privacy, licensing, or credits?{' '}
            <button
              type="button"
              onClick={onOpenContact}
              className="font-medium text-[#FF5A36] underline-offset-4 hover:underline"
            >
              Send a message
            </button>
            .
          </p>
        </section>
      </div>
    </section>
  );
}
