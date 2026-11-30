declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export interface AnalyticsEvent {
  type: 'page_view' | 'event';
  name: string;
  params: Record<string, string | number | boolean>;
  timestamp: number;
}

let initializedMeasurementId: string | null = null;
const recordedEvents: AnalyticsEvent[] = [];

/**
 * Resolves the GA4 measurement ID from Vite environment variables or an explicit override.
 */
export function resolveMeasurementId(explicitId?: string): string {
  if (explicitId && explicitId.trim().length > 0) {
    return explicitId.trim();
  }
  const envId =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.VITE_GA_MEASUREMENT_ID === 'string'
      ? import.meta.env.VITE_GA_MEASUREMENT_ID.trim()
      : '';
  return envId;
}

/**
 * Initializes Google Analytics 4 (gtag.js) dynamically when a valid measurement ID is configured.
 * Safely sets up window.dataLayer and window.gtag without blocking initial render.
 */
export function initAnalytics(explicitId?: string): boolean {
  const measurementId = resolveMeasurementId(explicitId);
  if (!measurementId || typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  if (initializedMeasurementId === measurementId) {
    return true;
  }

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }

  const existingScript = document.querySelector<HTMLScriptElement>(
    `script[src*="googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}"]`
  );

  if (!existingScript) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);
  }

  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    send_page_view: false,
    anonymize_ip: true,
  });

  initializedMeasurementId = measurementId;
  return true;
}

/**
 * Tracks a SPA route navigation in Google Analytics across all paths.
 */
export function trackPageView(path: string, title: string): AnalyticsEvent {
  const params = {
    page_path: path,
    page_title: title,
  };

  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', params);
  }

  const record: AnalyticsEvent = {
    type: 'page_view',
    name: 'page_view',
    params,
    timestamp: Date.now(),
  };
  recordedEvents.push(record);
  return record;
}

/**
 * Tracks custom user engagement events (door clicks, ability card flips, contact submissions).
 */
export function trackEvent(
  eventName: string,
  params: Record<string, string | number | boolean> = {}
): AnalyticsEvent {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }

  const record: AnalyticsEvent = {
    type: 'event',
    name: eventName,
    params,
    timestamp: Date.now(),
  };
  recordedEvents.push(record);
  return record;
}

/**
 * Returns recorded analytics events for diagnostics and unit test verification.
 */
export function getRecordedAnalyticsEvents(): readonly AnalyticsEvent[] {
  return recordedEvents;
}

export function resetAnalyticsStateForTests(): void {
  initializedMeasurementId = null;
  recordedEvents.length = 0;
}
