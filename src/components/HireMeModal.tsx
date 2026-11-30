import React, { type FormEvent, useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, Mail, X } from 'lucide-react';
import {
  CONTACT_NEED_OPTIONS,
  PROFILE,
  TIMELINE_BUDGET_OPTIONS,
} from '../data/portfolioItems';

interface ContactFormData {
  need: string;
  name: string;
  company: string;
  email: string;
  timeline: string;
  details: string;
}

export function buildMailtoPayload(data: ContactFormData): {
  url: string;
  subject: string;
  body: string;
} {
  const cleanNeed = data.need.trim() || 'Project Inquiry';
  const cleanName = data.name.trim() || 'Visitor';
  const cleanCompany = data.company.trim();
  const cleanEmail = data.email.trim();
  const cleanTimeline = data.timeline.trim() || TIMELINE_BUDGET_OPTIONS[0];
  const cleanDetails = data.details.trim();

  const subject = `[Portfolio Inquiry] ${cleanNeed} — ${cleanName}`;
  const bodyLines = [
    'Hi Tafhimul,',
    '',
    "I'd love to discuss working together:",
    '',
    `Need: ${cleanNeed}`,
    `Name: ${cleanName}`,
    ...(cleanCompany ? [`Company / Studio: ${cleanCompany}`] : []),
    ...(cleanEmail ? [`Reply Email: ${cleanEmail}`] : []),
    `Timeline: ${cleanTimeline}`,
    '',
    'Message / Details:',
    cleanDetails,
  ];
  const body = bodyLines.join('\n');
  const url = `mailto:${encodeURIComponent(
    PROFILE.email
  )}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return { url, subject, body };
}

export function triggerMailto(url: string) {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

interface HireMeModalProps {
  open: boolean;
  onClose: () => void;
}

const INITIAL_DATA: ContactFormData = {
  need: CONTACT_NEED_OPTIONS[0].label,
  name: '',
  company: '',
  email: '',
  timeline: TIMELINE_BUDGET_OPTIONS[0],
  details: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const HireMeModal: React.FC<HireMeModalProps> = ({ open, onClose }) => {
  const [formData, setFormData] = useState<ContactFormData>(INITIAL_DATA);
  const [error, setError] = useState<string | null>(null);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [submittedBody, setSubmittedBody] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const resetForm = () => {
    setFormData(INITIAL_DATA);
    setError(null);
    setSubmittedUrl(null);
    setSubmittedBody('');
    setCopied(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (formData.name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!EMAIL_PATTERN.test(formData.email.trim())) {
      setError('Please enter a valid reply email address.');
      return;
    }
    if (formData.details.trim().length < 8) {
      setError('Please write a brief note about your project or inquiry.');
      return;
    }

    setError(null);
    const { url, body } = buildMailtoPayload(formData);
    setSubmittedUrl(url);
    setSubmittedBody(body);
    triggerMailto(url);
  };

  const handleCopy = async () => {
    if (!submittedBody || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(submittedBody);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hire-me-title"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-3 backdrop-blur-md md:p-6"
      onClick={onClose}
    >
      <div
        className="deck-scroll relative max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-[#2A2A2A] bg-[#070707] p-6 md:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#1E1E1E] pb-4">
          <div>
            <p className="font-mono-tech text-[10.5px] tracking-[0.16em] text-[#F4F2ED] uppercase">
              {submittedUrl ? 'EMAIL DRAFT READY' : 'HIRE ME / DIRECT INQUIRY'}
            </p>
            <h2
              id="hire-me-title"
              className="font-bodoni mt-1 text-3xl font-bold text-[#F4F2ED]"
            >
              {submittedUrl ? 'Open your email to send' : 'Write to Tafhimul'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Hire Me modal"
            className="cursor-pointer border border-[#282828] p-1.5 text-[#9A9790] transition-colors hover:border-[#F4F2ED] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submittedUrl ? (
          <div className="mt-6 space-y-5">
            <p className="text-sm leading-relaxed text-[#B5B2AA]">
              Your email client should open with your message pre-filled to{' '}
              <span className="font-medium text-[#F4F2ED]">
                {PROFILE.email}
              </span>
              . Just hit send there—or copy the formatted note below.
            </p>

            <pre className="max-h-56 overflow-y-auto border border-[#1E1E1E] bg-black p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#C8C5BE]">
              {submittedBody}
            </pre>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={submittedUrl}
                className="font-mono-tech inline-flex items-center gap-2 bg-[#F4F2ED] px-5 py-3 text-[11px] font-medium tracking-[0.14em] text-black uppercase transition-opacity hover:opacity-90"
              >
                <Mail className="h-3.5 w-3.5" />
                OPEN IN EMAIL APP &#8599;
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="font-mono-tech inline-flex cursor-pointer items-center gap-2 border border-[#2B2B2B] px-4 py-3 text-[11px] tracking-[0.12em] text-[#F4F2ED] uppercase transition-colors hover:border-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#F4F2ED]" />
                    COPIED MESSAGE
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    COPY MESSAGE
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="font-mono-tech ml-auto cursor-pointer text-[10.5px] tracking-[0.12em] text-[#7A7A7A] uppercase hover:text-white"
              >
                WRITE ANOTHER
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            {/* Need selector */}
            <div>
              <label className="font-mono-tech mb-2 block text-[10.5px] tracking-[0.14em] text-[#8E8B84] uppercase">
                What do you need?
              </label>
              <div className="flex flex-wrap gap-2">
                {CONTACT_NEED_OPTIONS.map((opt) => {
                  const selected = formData.need === opt.label;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, need: opt.label }))
                      }
                      className={`font-mono-tech cursor-pointer border px-3 py-1.5 text-[10.5px] tracking-[0.08em] uppercase transition-colors ${
                        selected
                          ? 'border-[#F4F2ED] bg-[#F4F2ED] text-black'
                          : 'border-[#242424] bg-black text-[#9A9790] hover:border-[#555555] hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Name & Company */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="hire-name"
                  className="font-mono-tech mb-1.5 block text-[10.5px] tracking-[0.14em] text-[#8E8B84] uppercase"
                >
                  Your Name *
                </label>
                <input
                  id="hire-name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Alex Rahman"
                  className="w-full border border-[#2C2C2C] bg-black px-3.5 py-2.5 text-sm text-[#F4F2ED] placeholder-[#8A8882] focus:border-[#F4F2ED] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="hire-company"
                  className="font-mono-tech mb-1.5 block text-[10.5px] tracking-[0.14em] text-[#9A9790] uppercase"
                >
                  Company / Studio
                </label>
                <input
                  id="hire-company"
                  type="text"
                  value={formData.company}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      company: e.target.value,
                    }))
                  }
                  placeholder="Optional"
                  className="w-full border border-[#2C2C2C] bg-black px-3.5 py-2.5 text-sm text-[#F4F2ED] placeholder-[#8A8882] focus:border-[#F4F2ED] focus:outline-none"
                />
              </div>
            </div>

            {/* Reply Email & Timeline */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="hire-email"
                  className="font-mono-tech mb-1.5 block text-[10.5px] tracking-[0.14em] text-[#9A9790] uppercase"
                >
                  Your Reply Email *
                </label>
                <input
                  id="hire-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="you@domain.com"
                  className="w-full border border-[#2C2C2C] bg-black px-3.5 py-2.5 text-sm text-[#F4F2ED] placeholder-[#8A8882] focus:border-[#F4F2ED] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="hire-timeline"
                  className="font-mono-tech mb-1.5 block text-[10.5px] tracking-[0.14em] text-[#9A9790] uppercase"
                >
                  Timeline
                </label>
                <select
                  id="hire-timeline"
                  value={formData.timeline}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      timeline: e.target.value,
                    }))
                  }
                  className="w-full border border-[#2C2C2C] bg-black px-3.5 py-2.5 text-sm text-[#F4F2ED] focus:border-[#F4F2ED] focus:outline-none"
                >
                  {TIMELINE_BUDGET_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Project Note */}
            <div>
              <label
                htmlFor="hire-details"
                className="font-mono-tech mb-1.5 block text-[10.5px] tracking-[0.14em] text-[#9A9790] uppercase"
              >
                Your Message *
              </label>
              <textarea
                id="hire-details"
                required
                rows={4}
                value={formData.details}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, details: e.target.value }))
                }
                placeholder="Tell me about the design, video edit, server setup, or role you have in mind..."
                className="w-full resize-y border border-[#2C2C2C] bg-black px-3.5 py-2.5 text-sm text-[#F4F2ED] placeholder-[#8A8882] focus:border-[#F4F2ED] focus:outline-none"
              />
            </div>

            {error && (
              <p className="font-mono-tech text-xs text-[#F4F2ED]">{error}</p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E1E1E] pt-4">
              <span className="font-mono-tech text-[10.5px] text-[#9A9790]">
                OPENS EMAIL TO {PROFILE.email}
              </span>
              <button
                type="submit"
                className="font-mono-tech inline-flex cursor-pointer items-center gap-2 bg-[#F4F2ED] px-5 py-3 text-[11px] font-medium tracking-[0.14em] text-black uppercase transition-opacity hover:opacity-90"
              >
                <span>SEND TO MY EMAIL</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
