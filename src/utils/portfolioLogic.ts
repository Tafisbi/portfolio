export interface LocalClockSnapshot {
  time: string;
  time12h: string;
  date: string;
  longDate: string;
  shortDate: string;
  year: string;
  timeZone: string;
  dhakaTime12h: string;
  isAvailableDhaka: boolean;
}

export interface ContactFormData {
  need: string;
  name: string;
  company: string;
  email: string;
  timeline: string;
  details: string;
  honeypot: string;
}

export interface StepValidationResult {
  valid: boolean;
  error?: string;
}

export interface MailtoBuildResult {
  url: string;
  subject: string;
  body: string;
  blockedByHoneypot: boolean;
}

/**
 * Formats a Date into deterministic 24-hour and 12-hour clock strings, date labels, and timezone abbreviation.
 */
export function formatLocalClock(date: Date, locale = 'en-US'): LocalClockSnapshot {
  const timeFormatter = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const dateFormatter = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const tzParts = new Intl.DateTimeFormat(locale, {
    timeZoneName: 'short',
  }).formatToParts(date);

  const tzName = tzParts.find((part) => part.type === 'timeZoneName')?.value ?? 'LOCAL';

  const rawHours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const period = rawHours >= 12 ? 'pm' : 'am';
  const hour12 = rawHours % 12 === 0 ? 12 : rawHours % 12;
  const time12h = `${hour12}:${minutes}${period}`;

  const dayNum = date.getDate();
  const monthLong = new Intl.DateTimeFormat(locale, { month: 'long' }).format(date);
  const monthShort = new Intl.DateTimeFormat(locale, { month: 'short' }).format(date);
  const year = String(date.getFullYear());

  let dhakaTime12h = time12h;
  let isAvailableDhaka = true;
  try {
    const dhakaParts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Dhaka',
      hour: 'numeric',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(date);
    const dhakaHour = Number(dhakaParts.find((part) => part.type === 'hour')?.value ?? '12');
    const dhakaMinutes = dhakaParts.find((part) => part.type === 'minute')?.value ?? '00';
    const dhakaPeriod = dhakaHour >= 12 ? 'pm' : 'am';
    const dhakaH12 = dhakaHour % 12 === 0 ? 12 : dhakaHour % 12;
    dhakaTime12h = `${dhakaH12}:${dhakaMinutes}${dhakaPeriod}`;
    isAvailableDhaka = dhakaHour >= 9 && dhakaHour <= 23;
  } catch {
    // Fallback if timezone not supported in environment
  }

  return {
    time: timeFormatter.format(date),
    time12h,
    date: dateFormatter.format(date),
    longDate: `${dayNum} ${monthLong}, ${year}`,
    shortDate: `${dayNum} ${monthShort}`,
    year,
    timeZone: tzName,
    dhakaTime12h,
    isAvailableDhaka,
  };
}

/**
 * Extracts a 4-digit year array for the slot-machine rolling digit display.
 * Falls back cleanly to ['2', '0', '2', '6'] if input contains fewer than 4 digits.
 */
export function extractYearDigits(yearInput: string): [string, string, string, string] {
  const match = yearInput.match(/\d{4}/);
  const yearStr = match ? match[0] : '2026';
  return [yearStr[0], yearStr[1], yearStr[2], yearStr[3]];
}

/**
 * Formats a 0-based active index and total count into "01 / 05" editorial counter format.
 */
export function formatProgressCounter(activeIndex: number, total: number): string {
  const safeTotal = Math.max(1, total);
  const clamped = Math.min(Math.max(0, activeIndex), safeTotal - 1);
  const current = String(clamped + 1).padStart(2, '0');
  const max = String(safeTotal).padStart(2, '0');
  return `${current} / ${max}`;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates each step (1 through 5) of the Contact Modal form.
 */
export function validateContactStep(step: number, data: ContactFormData): StepValidationResult {
  if (step === 1) {
    if (!data.need.trim()) {
      return { valid: false, error: 'Please select an option so I know how to help.' };
    }
    return { valid: true };
  }

  if (step === 2) {
    if (data.name.trim().length < 2) {
      return { valid: false, error: 'Please enter your name (at least 2 characters).' };
    }
    return { valid: true };
  }

  if (step === 3) {
    const trimmedEmail = data.email.trim();
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      return { valid: false, error: 'Please enter a valid email address.' };
    }
    return { valid: true };
  }

  if (step === 4) {
    if (data.details.trim().length < 10) {
      return {
        valid: false,
        error: 'Share a brief note about your project or question (at least 10 characters).',
      };
    }
    return { valid: true };
  }

  return { valid: true };
}

/**
 * Builds an RFC-compliant mailto: link with pre-filled inquiry details.
 * If the hidden honeypot field is populated, flags the submission as blocked.
 */
export function buildContactMailto(
  recipientEmail: string,
  data: ContactFormData
): MailtoBuildResult {
  const blockedByHoneypot = data.honeypot.trim().length > 0;
  const cleanNeed = data.need.trim() || 'Project Inquiry';
  const cleanName = data.name.trim() || 'Visitor';
  const cleanCompany = data.company.trim();
  const cleanEmail = data.email.trim();
  const cleanTimeline = data.timeline.trim() || 'Flexible / Exploring';
  const cleanDetails = data.details.trim();

  const subject = `[Portfolio Inquiry] ${cleanNeed} — ${cleanName}`;
  const bodyLines = [
    `Hi Tafhimul,`,
    ``,
    `I'd love to discuss a project:`,
    ``,
    `Need: ${cleanNeed}`,
    `Name: ${cleanName}`,
    ...(cleanCompany ? [`Company / Studio: ${cleanCompany}`] : []),
    `Reply Email: ${cleanEmail}`,
    `Timeline: ${cleanTimeline}`,
    ``,
    `Project Details:`,
    cleanDetails,
  ];
  const body = bodyLines.join('\n');

  const url = `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  return {
    url,
    subject,
    body,
    blockedByHoneypot,
  };
}
