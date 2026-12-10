/**
 * Client-side conversion tracking (GA4 through gtag, set up in organisms/Analytics.astro).
 * Events, from day one (the brief):
 *   - generate_lead   an inquiry was delivered. Params: interest, budget, project, form_location.
 *   - whatsapp_click  any wa.me link was clicked. Params: link_location, project.
 * Mark both as key events in GA4 (docs/INQUIRIES.md). Consent Mode decides what
 * GA stores; without GA configured the events go to dataLayer only.
 *
 * The first campaign or referrer of the visit is kept in sessionStorage and sent
 * with the inquiry, so the team sees which posts bring qualified leads.
 */
type Params = Record<string, string | undefined>;

const SOURCE_KEY = 'bbg-source';

export function track(event: string, params: Params = {}): void {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v));
  const w = window as unknown as { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] };
  if (typeof w.gtag === 'function') w.gtag('event', event, clean);
  else (w.dataLayer ??= []).push({ event, ...clean });
}

/** Keeps the first utm_* campaign or outside referrer of this visit. */
function captureSource(): void {
  try {
    if (sessionStorage.getItem(SOURCE_KEY)) return;
    const params = new URLSearchParams(location.search);
    const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']
      .map((k) => (params.get(k) ? `${k.slice(4)}=${params.get(k)}` : ''))
      .filter(Boolean)
      .join(' ');
    let source = utm;
    if (!source && document.referrer) {
      const ref = new URL(document.referrer);
      if (ref.host !== location.host) source = `referrer=${ref.host}`;
    }
    sessionStorage.setItem(SOURCE_KEY, (source || 'direct').slice(0, 300));
  } catch {
    // storage blocked: no source, the inquiry still works
  }
}

export function visitSource(): string {
  try {
    return sessionStorage.getItem(SOURCE_KEY) ?? '';
  } catch {
    return '';
  }
}

/** Where on the page a link sits: the closest data-track-area, else the page path. */
function areaOf(el: Element): string {
  return el.closest<HTMLElement>('[data-track-area]')?.dataset.trackArea ?? location.pathname;
}

let started = false;

export function initTracking(): void {
  if (started) return;
  started = true;
  captureSource();
  document.addEventListener(
    'click',
    (event) => {
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href*="wa.me/"]');
      if (!link) return;
      track('whatsapp_click', {
        link_location: areaOf(link),
        project: link.closest<HTMLElement>('[data-project]')?.dataset.project,
        page_path: location.pathname,
      });
    },
    { capture: true },
  );
}
