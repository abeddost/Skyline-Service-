// Google tag behind a consent notice (components/Consent.astro).
//
// Until the visitor agrees, nothing is requested from Google and no cookie is
// set. The choice is kept in localStorage and can be changed at any time with
// "Cookie-Einstellungen" in the footer.

const KEY = 'mainstadt-consent-v1';
type Choice = 'granted' | 'denied';
type TagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
const w = window as TagWindow;
let loaded = false;

const read = (): Choice | null => {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
};
const write = (choice: Choice) => {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    /* private mode: the choice then only holds for this page */
  }
};

// The snippet from Google Analytics ("Set up a Google tag"), loaded on demand.
function load(id: string) {
  if (loaded) return;
  loaded = true;
  w.dataLayer = w.dataLayer || [];
  // Google's code expects the `arguments` object itself, not an array.
  w.gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  // Statistics only. The advertising signals stay off; the notice does not ask for them.
  w.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  w.gtag('js', new Date());
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.append(s);
}

// Removes the Analytics cookies after consent is withdrawn.
function clearCookies() {
  const host = location.hostname;
  const domains = ['', host, `.${host}`, `.${host.replace(/^www\./, '')}`];
  for (const part of document.cookie.split(';')) {
    const name = part.split('=')[0].trim();
    if (!/^_ga|^_gid$|^_gat/.test(name)) continue;
    for (const d of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ''}`;
    }
  }
}

/** Sends an event to Google Analytics. Does nothing without consent. */
export function track(event: string, data: Record<string, unknown> = {}) {
  w.gtag?.('event', event, data);
}

export function initConsent() {
  const box = document.querySelector<HTMLElement>('[data-cookie-notice]');
  const id = box?.dataset.tag;
  if (!box || !id) return;
  const status = box.querySelector<HTMLElement>('[data-cookie-status]');

  // Pages that open with a full-screen hero have their headline and main
  // button at the bottom of the screen, so the notice sits under the header
  // there. Everywhere else it sits at the bottom.
  box.classList.toggle('consent--top', Boolean(document.querySelector('.hero-scroll, .page-hero--media')));

  const choice = read();
  if (choice === 'granted') load(id);
  else if (!choice) box.hidden = false;

  box.querySelector('[data-cookie-accept]')?.addEventListener('click', () => {
    write('granted');
    box.hidden = true;
    load(id);
  });
  box.querySelector('[data-cookie-deny]')?.addEventListener('click', () => {
    write('denied');
    box.hidden = true;
    if (loaded) {
      // Consent withdrawn: remove the cookies and reload, so the tag is gone.
      w.gtag?.('consent', 'update', { analytics_storage: 'denied' });
      clearCookies();
      location.reload();
    }
  });
  // "Cookie-Einstellungen" in the footer opens the notice again and shows
  // what is currently chosen.
  document.querySelectorAll('[data-cookie-open]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const now = read();
      if (status) {
        status.hidden = !now;
        status.textContent = now ? `Ihre aktuelle Auswahl: ${now === 'granted' ? 'akzeptiert' : 'abgelehnt'}.` : '';
      }
      box.hidden = false;
      box.querySelector<HTMLElement>('[data-cookie-title]')?.focus();
    }),
  );
}
