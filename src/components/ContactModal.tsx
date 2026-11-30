import { type FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Copy, Mail, X } from 'lucide-react';
import {
  CONTACT_NEED_OPTIONS,
  PROFILE,
  TIMELINE_BUDGET_OPTIONS,
} from '../data/portfolioData';
import {
  buildContactMailto,
  validateContactStep,
  type ContactFormData,
} from '../utils/portfolioLogic';
import { trackEvent } from '../utils/analytics';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

const INITIAL_DATA: ContactFormData = {
  need: '',
  name: '',
  company: '',
  email: '',
  timeline: TIMELINE_BUDGET_OPTIONS[0],
  details: '',
  honeypot: '',
};

const TOTAL_STEPS = 5;

export function ContactModal({ open, onClose }: ContactModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<ContactFormData>(INITIAL_DATA);
  const [error, setError] = useState<string | null>(null);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [submittedBody, setSubmittedBody] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const resetAndClose = () => {
    setStep(1);
    setFormData(INITIAL_DATA);
    setError(null);
    setSubmittedUrl(null);
    setSubmittedBody('');
    setCopied(false);
    onClose();
  };

  const handleNext = () => {
    const validation = validateContactStep(step, formData);
    if (!validation.valid) {
      setError(validation.error ?? 'Please complete this step before continuing.');
      return;
    }

    setError(null);
    const nextStep = Math.min(TOTAL_STEPS, step + 1);
    setStep(nextStep);
    trackEvent('contact_step_advanced', { step: nextStep });
  };

  const handleBack = () => {
    setError(null);
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    for (let s = 1; s <= 4; s += 1) {
      const check = validateContactStep(s, formData);
      if (!check.valid) {
        setStep(s);
        setError(check.error ?? 'Please review this step.');
        return;
      }
    }

    const result = buildContactMailto(PROFILE.email, formData);
    if (result.blockedByHoneypot) {
      resetAndClose();
      return;
    }

    setSubmittedUrl(result.url);
    setSubmittedBody(result.body);
    trackEvent('contact_form_submitted', { need: formData.need });

    // Open mailto: link safely without window.open
    const anchor = document.createElement('a');
    anchor.href = result.url;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const handleCopyMessage = async () => {
    if (!submittedBody || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(submittedBody);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.1 : 0.22 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 18, scale: 0.99 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-b-0 border-[#ededed]/10 bg-[#1c1a18] p-4 pb-6 sm:max-h-[92vh] sm:rounded-2xl sm:border-b sm:p-8"
          >
            {/* Mobile sheet drag handle */}
            <div
              aria-hidden="true"
              className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#ededed]/15 sm:hidden"
            />

            {/* Modal Top Bar */}
            <div className="flex items-center justify-between gap-4 border-b border-[#ededed]/8 pb-3 sm:pb-4">
              <div>
                <p className="font-mono text-[11px] text-[#FF5A36] tabular-nums sm:text-xs">
                  {submittedUrl ? 'Confirmation' : `${step} of ${TOTAL_STEPS}`}
                </p>
                <h2
                  id="contact-modal-title"
                  className="mt-0.5 font-display text-lg font-medium tracking-tight text-[#ededed] sm:mt-1 sm:text-2xl"
                >
                  {submittedUrl
                    ? 'Almost there'
                    : step === 1
                    ? 'What do you need?'
                    : step === 2
                    ? 'Who am I speaking with?'
                    : step === 3
                    ? 'Where can I reply?'
                    : step === 4
                    ? 'Tell me about the work'
                    : 'Review your note'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close contact dialog"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#ededed]/12 text-[#aaa398] transition-colors hover:border-[#ededed]/30 hover:text-[#ededed] sm:h-10 sm:w-10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Step Progress Hairline */}
            {!submittedUrl && (
              <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#141415] sm:mt-4">
                <motion.div
                  className="h-full origin-left bg-[#FF5A36]"
                  animate={{ scaleX: step / TOTAL_STEPS }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
            )}

            {/* Confirmation State */}
            {submittedUrl ? (
              <div className="mt-5 space-y-5 sm:mt-6 sm:space-y-6">
                <p className="text-sm leading-relaxed text-[#aaa398] sm:text-base">
                  Your default email app should now open with your answers pre-filled to{' '}
                  <span className="font-medium text-[#ededed]">{PROFILE.email}</span>.
                  Hit send there to complete your message.
                </p>

                <div className="rounded-xl border border-[#ededed]/8 bg-[#141415] p-3.5 text-xs text-[#aaa398] sm:p-4 sm:text-sm">
                  <p className="font-medium text-[#ededed]">Summary prepared</p>
                  <p className="mt-1">
                    {formData.need} · {formData.name} ({formData.email})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:gap-3 sm:pt-2">
                  <a
                    href={submittedUrl}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FF5A36] px-4 py-2.5 text-[13px] font-medium text-[#141415] transition-colors hover:bg-[#FF7050] sm:min-h-[46px] sm:px-5 sm:text-sm"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Write to my email</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#ededed]/12 px-4 py-2.5 text-[13px] font-medium text-[#ededed] transition-colors hover:border-[#ededed]/30 sm:min-h-[46px] sm:px-5 sm:text-sm"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-[#FF5A36]" aria-hidden="true" />
                        <span>Copied note</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copy message</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="ml-auto min-h-[44px] px-2 text-sm font-medium text-[#aaa398] transition-colors hover:text-[#ededed]"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-4 sm:mt-6">
                {/* Hidden Honeypot Field */}
                <div aria-hidden="true" className="hidden">
                  <label htmlFor="contact-website-hp">Leave this field empty</label>
                  <input
                    id="contact-website-hp"
                    name="website_url"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.honeypot}
                    onChange={(event) =>
                      setFormData((prev) => ({ ...prev, honeypot: event.target.value }))
                    }
                  />
                </div>

                {/* Step 1: What do you need? */}
                {step === 1 && (
                  <fieldset className="space-y-2 sm:space-y-2.5">
                    <legend className="sr-only">What do you need?</legend>
                    {CONTACT_NEED_OPTIONS.map((option) => {
                      const selected = formData.need === option.label;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({ ...prev, need: option.label }));
                            setError(null);
                          }}
                          aria-pressed={selected}
                          className={`flex min-h-[48px] w-full items-start justify-between gap-3 rounded-xl border p-3 text-left transition-colors sm:gap-4 sm:p-4 ${
                            selected
                              ? 'border-[#FF5A36] bg-[#FF5A36]/12'
                              : 'border-[#ededed]/8 bg-[#141415] hover:border-[#ededed]/22'
                          }`}
                        >
                          <div>
                            <p className="text-[13px] font-medium text-[#ededed] sm:text-sm">
                              {option.label}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-snug text-[#aaa398] sm:text-xs">
                              {option.detail}
                            </p>
                          </div>
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? 'border-[#FF5A36] bg-[#FF5A36] text-[#141415]'
                                : 'border-[#ededed]/15'
                            }`}
                          >
                            {selected && <Check className="h-3 w-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </fieldset>
                )}

                {/* Step 2: Name & Company */}
                {step === 2 && (
                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-[#ededed]"
                      >
                        Your name <span className="text-[#FF5A36]">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        autoFocus
                        placeholder="Alex Rivera"
                        value={formData.name}
                        onChange={(event) => {
                          setFormData((prev) => ({ ...prev, name: event.target.value }));
                          setError(null);
                        }}
                        className="mt-2 w-full rounded-xl border border-[#ededed]/10 bg-[#141415] px-4 py-3 text-sm text-[#ededed] placeholder:text-[#aaa398]/40 focus:border-[#FF5A36] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-company"
                        className="block text-sm font-medium text-[#ededed]"
                      >
                        Company or studio{' '}
                        <span className="text-xs font-normal text-[#aaa398]">
                          (optional)
                        </span>
                      </label>
                      <input
                        id="contact-company"
                        type="text"
                        placeholder="Studio North"
                        value={formData.company}
                        onChange={(event) =>
                          setFormData((prev) => ({ ...prev, company: event.target.value }))
                        }
                        className="mt-2 w-full rounded-xl border border-[#ededed]/10 bg-[#141415] px-4 py-3 text-sm text-[#ededed] placeholder:text-[#aaa398]/40 focus:border-[#FF5A36] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Step 3: Email */}
                {step === 3 && (
                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-[#ededed]"
                      >
                        Email address <span className="text-[#FF5A36]">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        autoFocus
                        placeholder="you@studio.com"
                        value={formData.email}
                        onChange={(event) => {
                          setFormData((prev) => ({ ...prev, email: event.target.value }));
                          setError(null);
                        }}
                        className="mt-2 w-full rounded-xl border border-[#ededed]/10 bg-[#141415] px-4 py-3 text-sm text-[#ededed] placeholder:text-[#aaa398]/40 focus:border-[#FF5A36] focus:outline-none"
                      />
                      <p className="mt-2 text-xs text-[#aaa398]">
                        I typically reply within one business day.
                      </p>
                    </div>
                  </div>
                )}

                {/* Step 4: Project Details & Timeline */}
                {step === 4 && (
                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="contact-details"
                        className="block text-sm font-medium text-[#ededed]"
                      >
                        Project details or question{' '}
                        <span className="text-[#FF5A36]">*</span>
                      </label>
                      <textarea
                        id="contact-details"
                        rows={4}
                        required
                        autoFocus
                        placeholder="Tell me what you're building, your goals, and any links or context..."
                        value={formData.details}
                        onChange={(event) => {
                          setFormData((prev) => ({
                            ...prev,
                            details: event.target.value,
                          }));
                          setError(null);
                        }}
                        className="mt-2 w-full rounded-xl border border-[#ededed]/10 bg-[#141415] px-4 py-3 text-sm text-[#ededed] placeholder:text-[#aaa398]/40 focus:border-[#FF5A36] focus:outline-none"
                      />
                    </div>

                    <div>
                      <span className="block text-sm font-medium text-[#ededed]">
                        Target timeline
                      </span>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {TIMELINE_BUDGET_OPTIONS.map((option) => {
                          const active = formData.timeline === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() =>
                                setFormData((prev) => ({ ...prev, timeline: option }))
                              }
                              aria-pressed={active}
                              className={`rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                                active
                                  ? 'border-[#FF5A36] bg-[#FF5A36]/15 text-[#ededed]'
                                  : 'border-[#ededed]/8 bg-[#141415] text-[#aaa398] hover:border-[#ededed]/22 hover:text-[#ededed]'
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 5: Review & Submit */}
                {step === 5 && (
                  <div className="space-y-4">
                    <p className="text-sm text-[#aaa398]">
                      Double-check your answers below. Submitting opens your email client
                      addressed to{' '}
                      <span className="text-[#ededed]">{PROFILE.email}</span>.
                    </p>
                    <dl className="divide-y divide-[#ededed]/8 rounded-xl border border-[#ededed]/8 bg-[#141415] px-5 py-2 text-sm">
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-[#aaa398]">Need</dt>
                        <dd className="text-right font-medium text-[#ededed]">
                          {formData.need}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-[#aaa398]">Name</dt>
                        <dd className="text-right font-medium text-[#ededed]">
                          {formData.name}
                          {formData.company ? ` · ${formData.company}` : ''}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-[#aaa398]">Email</dt>
                        <dd className="text-right font-medium text-[#ededed]">
                          {formData.email}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-[#aaa398]">Timeline</dt>
                        <dd className="text-right font-medium text-[#ededed]">
                          {formData.timeline}
                        </dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-[#aaa398]">Details</dt>
                        <dd className="mt-1.5 whitespace-pre-wrap text-[#ededed]">
                          {formData.details}
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}

                {/* Validation Error */}
                {error && (
                  <p
                    role="alert"
                    className="mt-4 rounded-lg border border-[#FF5A36]/50 bg-[#FF5A36]/12 px-4 py-2.5 text-xs font-medium text-[#ededed]"
                  >
                    {error}
                  </p>
                )}

                {/* Navigation Footer */}
                <div className="mt-7 flex items-center justify-between gap-4 border-t border-[#ededed]/8 pt-5">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={handleBack}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#ededed]/12 px-4 py-2 text-sm font-medium text-[#ededed] transition-colors hover:border-[#ededed]/30"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Back</span>
                    </button>
                  ) : (
                    <span className="text-xs text-[#aaa398]">
                      Direct to {PROFILE.email}
                    </span>
                  )}

                  {step < TOTAL_STEPS ? (
                    <button
                      key="contact-continue-btn"
                      type="button"
                      onClick={handleNext}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FF5A36] px-6 py-2.5 text-sm font-medium text-[#141415] transition-colors hover:bg-[#FF7050]"
                    >
                      <span>Continue</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      key="contact-submit-btn"
                      type="submit"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FF5A36] px-6 py-2.5 text-sm font-medium text-[#141415] transition-colors hover:bg-[#FF7050]"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Open email &amp; send</span>
                    </button>
                  )}
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
