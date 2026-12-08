import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, untracked } from '@angular/core';
import { LanguageService } from './language.service';
import { ThemeService } from './theme.service';
import { safeStorage } from './storage';

/** Only the live site is counted; previews and localhost stay out of the statistics. */
const TRACKED_HOSTS = ['mahdibey-portfolio.vercel.app', 'mahdibey.tech', 'www.mahdibey.tech'];
const ENDPOINT = '/api/collect';

/** Set by the /mahdenstats dashboard so the owner's own visits are not counted. */
export const OPT_OUT_KEY = 'stats-opt-out';

export type EventName =
  | 'section'
  | 'cv_download'
  | 'certificate'
  | 'project_link'
  | 'outbound'
  | 'email'
  | 'phone'
  | 'copy_email'
  | 'contact_sent'
  | 'lang'
  | 'theme'
  | 'filter';

/**
 * Cookieless visitor statistics. Sends small anonymous events to api/collect.mjs:
 * nothing is stored on the visitor's device and no IP address is kept on the server.
 *
 * Most events are picked up automatically: a click listener classifies links (CV, certificates,
 * project links, external profiles, mailto/tel), an IntersectionObserver reports each section
 * once, and effects report language and theme switches. Components call track() for the rest.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly document = inject(DOCUMENT);
  private readonly lang = inject(LanguageService);
  private readonly theme = inject(ThemeService);
  private readonly enabled =
    TRACKED_HOSTS.includes(location.hostname) && safeStorage.get(OPT_OUT_KEY) !== '1';
  private readonly seenSections = new Set<string>();
  private visibleSince = 0;
  private visibleMs = 0;

  constructor() {
    if (!this.enabled) return;
    this.pageview();
    this.watchClicks();
    this.watchTime();
    this.watchChanges();
  }

  track(name: EventName, label?: string, value?: number): void {
    this.send({ n: name, l: label, v: value });
  }

  /** Call once the sections are rendered (AppComponent.ngAfterViewInit). */
  observeSections(): void {
    if (!this.enabled || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = (e.target as HTMLElement).id;
          if (!e.isIntersecting || this.seenSections.has(id)) continue;
          this.seenSections.add(id);
          io.unobserve(e.target);
          this.track('section', id);
        }
      },
      // A section counts as "seen" once a third of the screen is filled by it.
      { rootMargin: '-33% 0px -33% 0px' },
    );
    this.document.querySelectorAll('main section[id]').forEach((s) => io.observe(s));
  }

  private pageview(): void {
    const params = new URLSearchParams(location.search);
    let referrer = '';
    try {
      referrer = this.document.referrer ? new URL(this.document.referrer).hostname.replace(/^www\./, '') : '';
    } catch {
      /* malformed referrer: treat as direct */
    }
    this.send({
      n: 'pageview',
      r: referrer || undefined,
      u: params.get('utm_source') || params.get('ref') || undefined,
      lang: this.lang.current(),
      t: this.theme.theme(),
      w: window.innerWidth,
    });
  }

  private watchClicks(): void {
    this.document.addEventListener(
      'click',
      (ev) => {
        const target = ev.target as Element | null;
        const link = target?.closest('a[href]') as HTMLAnchorElement | null;
        if (!link) return;
        const href = link.getAttribute('href') || '';
        if (href.startsWith('#')) return;
        if (href.startsWith('mailto:')) return this.track('email');
        if (href.startsWith('tel:')) return this.track('phone');

        const url = new URL(link.href, location.href);
        if (url.origin === location.origin) {
          const cv = url.pathname.match(/Mehdi_Bey_CV_([A-Z]{2})\.pdf$/);
          if (cv) return this.track('cv_download', cv[1]);
          if (url.pathname.includes('/certificates/')) {
            return this.track('certificate', decodeURIComponent(url.pathname.split('/').pop() || ''));
          }
          return;
        }

        // External link: inside a project card it counts for that project, otherwise as a profile click.
        const project = link.closest('[data-project]')?.getAttribute('data-project');
        if (project) return this.track('project_link', `${project}:${link.getAttribute('data-link') || 'link'}`);
        this.track('outbound', url.hostname.replace(/^www\./, ''));
      },
      { capture: true },
    );
  }

  /** Time the page was actually visible, reported whenever the tab is hidden or closed. */
  private watchTime(): void {
    const start = () => {
      if (this.document.visibilityState === 'visible') this.visibleSince = Date.now();
    };
    const stop = () => {
      if (!this.visibleSince) return;
      this.visibleMs += Date.now() - this.visibleSince;
      this.visibleSince = 0;
      const seconds = Math.round(this.visibleMs / 1000);
      this.visibleMs = 0;
      if (seconds > 0) this.send({ n: 'leave', v: seconds });
    };
    start();
    this.document.addEventListener('visibilitychange', () =>
      this.document.visibilityState === 'hidden' ? stop() : start(),
    );
    window.addEventListener('pagehide', stop);
  }

  /** Language and theme switches (the initial values are part of the pageview). */
  private watchChanges(): void {
    let firstLang = true;
    let firstTheme = true;
    effect(() => {
      const code = this.lang.current();
      if (firstLang) return void (firstLang = false);
      untracked(() => this.track('lang', code));
    });
    effect(() => {
      const theme = this.theme.theme();
      if (firstTheme) return void (firstTheme = false);
      untracked(() => this.track('theme', theme));
    });
  }

  private send(payload: Record<string, unknown>): void {
    if (!this.enabled) return;
    const body = JSON.stringify(payload);
    try {
      // sendBeacon survives page unload and sends text/plain, so no CORS preflight is needed.
      if (navigator.sendBeacon?.(ENDPOINT, body)) return;
    } catch {
      /* fall through to fetch */
    }
    fetch(ENDPOINT, { method: 'POST', body, keepalive: true }).catch(() => undefined);
  }
}
