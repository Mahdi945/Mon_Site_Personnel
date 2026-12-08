import { Component, computed, inject, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { OPT_OUT_KEY } from '../core/analytics.service';
import { safeStorage } from '../core/storage';
import { ThemeService } from '../core/theme.service';
import { BreakdownKey, Bucket, EventRow, Row, StatsResponse, Visit } from './stats.model';

const KEY_STORAGE = 'stats-key';
const TZ = 'Europe/Berlin';

/** Page order of the sections, for the "how far do visitors get" funnel. */
const SECTIONS: [string, string][] = [
  ['home', 'Home'],
  ['about', 'About'],
  ['skills', 'Skills'],
  ['experience', 'Experience'],
  ['certificates', 'Certificates'],
  ['projects', 'Projects'],
  ['case-study', 'Case study'],
  ['github', 'GitHub'],
  ['contact', 'Contact'],
];
const SECTION_NAME = Object.fromEntries(SECTIONS);

const LINK_KIND: Record<string, string> = { live: 'live demo', code: 'code', backend: 'backend code', link: 'link' };

const BREAKDOWNS: { key: BreakdownKey; title: string }[] = [
  { key: 'referrer', title: 'Sources' },
  { key: 'utm', title: 'Campaigns (?utm_source / ?ref)' },
  { key: 'country', title: 'Countries' },
  { key: 'city', title: 'Cities' },
  { key: 'device', title: 'Devices' },
  { key: 'browser', title: 'Browsers' },
  { key: 'os', title: 'Operating systems' },
  { key: 'lang', title: 'Site language on arrival' },
  { key: 'theme', title: 'Theme on arrival' },
];

/**
 * The last `count` Berlin calendar dates (YYYY-MM-DD), oldest first. Steps through calendar
 * dates at UTC noon rather than subtracting 24 h, so daylight-saving changes cannot repeat or skip a day.
 */
function lastDays(count: number): string[] {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date()).split('-').map(Number);
  const out: string[] = [];
  for (let i = count - 1; i >= 0; i--) out.push(new Date(Date.UTC(y, m - 1, d - i, 12)).toISOString().slice(0, 10));
  return out;
}
const shortDate = (key: string) =>
  new Date(key + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/**
 * Private visitor dashboard at /mahdenstats (bootstrapped instead of the portfolio by main.ts).
 * Not linked anywhere; the data API needs the STATS_PASSWORD. It is kept in localStorage when
 * "Remember this device" is ticked (stays logged in), otherwise in sessionStorage (until the tab closes).
 */
@Component({
  selector: 'app-root',
  templateUrl: './stats.component.html',
  styleUrls: ['./stats.component.css'],
})
export class StatsComponent {
  readonly theme = inject(ThemeService);
  readonly ranges = [
    { days: 1, label: 'Today' },
    { days: 7, label: '7 days' },
    { days: 30, label: '30 days' },
    { days: 90, label: '90 days' },
    { days: 364, label: '1 year' }, // 52 whole weeks
  ];
  readonly breakdowns = BREAKDOWNS;

  readonly key = signal(this.readKey());
  /** "Remember this device" on the login form; applied once the password is accepted. */
  readonly remember = signal(true);
  readonly days = signal(30);
  readonly data = signal<StatsResponse | null>(null);
  readonly status = signal<'login' | 'loading' | 'ready' | 'error'>(this.key() ? 'loading' : 'login');
  readonly error = signal('');
  readonly optedOut = signal(safeStorage.get(OPT_OUT_KEY) === '1');
  readonly hovered = signal<Bucket | null>(null);
  /** Id of the latest stats request; answers to older requests are ignored. */
  private request = 0;
  private projectNames: Record<string, string> = {};

  readonly totals = computed(() => this.data()?.totals);
  readonly engagedPct = computed(() => {
    const t = this.totals();
    return t?.visits ? Math.round((t.engaged / t.visits) * 100) : 0;
  });

  /** One bar per day (per week above 90 days), with empty days filled in. */
  readonly buckets = computed<Bucket[]>(() => {
    const d = this.data();
    if (!d) return [];
    const byDay = new Map(d.daily.map((r) => [r.day, r]));
    const days: Bucket[] = lastDays(d.days).map((key) => {
      const r = byDay.get(key);
      return { key, label: shortDate(key), visits: r?.visits ?? 0, pageviews: r?.pageviews ?? 0 };
    });
    if (d.days <= 90) return days;
    // Whole weeks counted back from today, so the newest bar is never a half-empty week.
    const weeks: Bucket[] = [];
    for (let end = days.length; end - 7 >= 0; end -= 7) {
      const chunk = days.slice(end - 7, end);
      weeks.push({
        key: chunk[0].key,
        label: `${chunk[0].label} – ${chunk[chunk.length - 1].label}`,
        visits: chunk.reduce((s, b) => s + b.visits, 0),
        pageviews: chunk.reduce((s, b) => s + b.pageviews, 0),
      });
    }
    return weeks.reverse();
  });
  readonly chartMax = computed(() => niceMax(Math.max(0, ...this.buckets().map((b) => b.visits))));
  readonly perWeek = computed(() => (this.data()?.days ?? 0) > 90);

  /** Share of visits that reached each section, in page order. */
  readonly funnel = computed(() => {
    const d = this.data();
    if (!d) return [];
    const seen = new Map((d.events['section'] ?? []).map((r) => [r.label, r.visitors]));
    const visits = d.totals.visits || 1;
    return SECTIONS.map(([id, name]) => {
      const n = seen.get(id) ?? 0;
      return { label: name, n, pct: Math.min(100, Math.round((n / visits) * 100)) };
    });
  });

  /** Everything visitors clicked, grouped into readable lists. */
  readonly actions = computed(() => {
    const e = this.data()?.events ?? {};
    const rows = (name: string, fmt: (label: string) => string = (l) => l): Row[] =>
      (e[name] ?? []).map((r: EventRow) => ({ label: fmt(r.label), n: r.n }));
    const single = (name: string, label: string): Row[] => {
      const n = (e[name] ?? []).reduce((s, r) => s + r.n, 0);
      return n ? [{ label, n }] : [];
    };
    return [
      { title: 'CV downloads (by language)', rows: rows('cv_download') },
      { title: 'Project links opened', rows: rows('project_link', (l) => this.projectLink(l)) },
      { title: 'Certificates opened', rows: rows('certificate') },
      { title: 'Profiles & external links', rows: rows('outbound') },
      {
        title: 'Contact',
        rows: [
          ...single('contact_sent', 'Form sent'),
          ...single('email', 'Email link'),
          ...single('copy_email', 'Email copied'),
          ...single('phone', 'Phone link'),
        ],
      },
      { title: 'Project filters', rows: rows('filter', (l) => l.charAt(0) + l.slice(1).toLowerCase()) },
      { title: 'Language switches', rows: rows('lang', (l) => l.toUpperCase()) },
      { title: 'Theme switches', rows: rows('theme') },
    ];
  });

  private readonly regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

  constructor() {
    inject(Title).setTitle('Visitor statistics · Mehdi Bey');
    inject(Meta).updateTag({ name: 'robots', content: 'noindex, nofollow' });
    fetch('assets/i18n/en.json')
      .then((r) => r.json())
      .then((j) => {
        for (const [id, item] of Object.entries<{ TITLE: string }>(j?.PROJECTS?.ITEMS ?? {})) {
          this.projectNames[id] = item.TITLE;
        }
        this.data.update((d) => (d ? { ...d } : d)); // re-render project names
      })
      .catch(() => undefined);
    if (this.key()) this.load();
  }

  login(password: string, remember: boolean): void {
    if (!password) return;
    this.remember.set(remember);
    this.key.set(password);
    this.load();
  }

  logout(): void {
    session.remove(KEY_STORAGE);
    safeStorage.remove(KEY_STORAGE);
    this.key.set('');
    this.data.set(null);
    this.status.set('login');
  }

  setRange(days: number): void {
    this.days.set(days);
    this.load();
  }

  toggleOptOut(): void {
    const next = !this.optedOut();
    safeStorage.set(OPT_OUT_KEY, next ? '1' : '0');
    this.optedOut.set(next);
  }

  async load(): Promise<void> {
    const request = ++this.request;
    this.hovered.set(null);
    this.status.set(this.data() ? 'ready' : 'loading');
    this.error.set('');
    try {
      const res = await fetch(`/api/stats?days=${this.days()}`, {
        headers: { Authorization: `Bearer ${this.key()}` },
        cache: 'no-store',
      });
      const body = res.ok ? await res.json() : null;
      if (request !== this.request) return; // a newer range was picked meanwhile
      if (res.status === 401) {
        this.logout();
        this.error.set('Wrong password.');
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this.data.set(body);
      this.status.set('ready');
      // Remembered: localStorage (survives closing the browser); otherwise only this tab.
      // If storage is blocked you simply stay logged in for this page.
      if (this.remember()) {
        safeStorage.set(KEY_STORAGE, this.key());
        session.remove(KEY_STORAGE);
      } else {
        session.set(KEY_STORAGE, this.key());
        safeStorage.remove(KEY_STORAGE);
      }
      // Your own visits should not count: the first successful login turns counting off here.
      if (safeStorage.get(OPT_OUT_KEY) === null) {
        safeStorage.set(OPT_OUT_KEY, '1');
        this.optedOut.set(true);
      }
    } catch (err) {
      if (request !== this.request) return;
      this.error.set(`Could not load the statistics (${(err as Error).message}).`);
      this.status.set(this.data() ? 'ready' : 'error');
    }
  }

  rows(key: BreakdownKey): Row[] {
    const list = this.data()?.breakdowns[key] ?? [];
    return key === 'country' ? list.map((r) => ({ ...r, label: this.country(r.label) })) : list;
  }

  /** Width of a bar relative to the largest value of its list. */
  pct(n: number, list: Row[]): number {
    const max = Math.max(1, ...list.map((r) => r.n));
    return Math.max(2, Math.round((n / max) * 100));
  }

  country(code: string | null): string {
    if (!code || code === '?') return 'Unknown';
    try {
      return this.regionNames.of(code) ?? code;
    } catch {
      return code;
    }
  }

  duration(seconds: number): string {
    if (!seconds) return '–';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m ? `${m} min ${s.toString().padStart(2, '0')} s` : `${s} s`;
  }

  time(ts: string): string {
    return new Date(ts).toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: TZ,
    });
  }

  clock(ts: string): string {
    return new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: TZ });
  }

  place(v: Visit): string {
    const country = this.country(v.country);
    return v.city ? `${v.city}, ${country}` : country;
  }

  source(v: Visit): string {
    return v.utm ? `${v.referrer ?? 'Direct'} · ${v.utm}` : (v.referrer ?? 'Direct');
  }

  /** Human-readable description of one event in a visit's timeline. */
  describe(e: { name: string; label: string | null }): { icon: string; text: string; strong: boolean } {
    const l = e.label ?? '';
    switch (e.name) {
      case 'pageview':
        return { icon: 'fa-solid fa-door-open', text: 'Opened the site', strong: false };
      case 'section':
        return { icon: 'fa-regular fa-eye', text: `Saw ${SECTION_NAME[l] ?? l}`, strong: false };
      case 'cv_download':
        return { icon: 'fa-solid fa-file-arrow-down', text: `Opened the CV (${l})`, strong: true };
      case 'certificate':
        return { icon: 'fa-solid fa-award', text: `Opened certificate ${l}`, strong: true };
      case 'project_link':
        return { icon: 'fa-solid fa-arrow-up-right-from-square', text: `Opened ${this.projectLink(l)}`, strong: true };
      case 'outbound':
        return { icon: 'fa-solid fa-link', text: `Went to ${l}`, strong: true };
      case 'email':
        return { icon: 'fa-solid fa-envelope', text: 'Clicked the email address', strong: true };
      case 'copy_email':
        return { icon: 'fa-regular fa-copy', text: 'Copied the email address', strong: true };
      case 'phone':
        return { icon: 'fa-solid fa-phone', text: 'Clicked the phone number', strong: true };
      case 'contact_sent':
        return { icon: 'fa-solid fa-paper-plane', text: `Sent a message (${l.toLowerCase() || 'contact form'})`, strong: true };
      case 'lang':
        return { icon: 'fa-solid fa-language', text: `Switched language to ${l.toUpperCase()}`, strong: false };
      case 'theme':
        return { icon: 'fa-solid fa-circle-half-stroke', text: `Switched to ${l} theme`, strong: false };
      case 'filter':
        return { icon: 'fa-solid fa-filter', text: `Filtered projects: ${l.toLowerCase()}`, strong: false };
      default:
        return { icon: 'fa-solid fa-circle', text: `${e.name} ${l}`, strong: false };
    }
  }

  /** Number of meaningful actions (clicks, downloads…) in a visit. */
  actionCount(v: Visit): number {
    return v.events.filter((e) => this.describe(e).strong).length;
  }

  /** "SHIPNOLOGY:live" -> "Shipnology · Transport & Logistics ERP (live demo)". */
  private projectLink(label: string): string {
    const [id, kind] = label.split(':');
    const name = id === 'CASE_STUDY' ? 'PAR case study' : (this.projectNames[id] ?? id);
    return `${name} (${LINK_KIND[kind] ?? kind})`;
  }

  private readKey(): string {
    return session.get(KEY_STORAGE) ?? safeStorage.get(KEY_STORAGE) ?? '';
  }
}

/** sessionStorage that never throws (same reason as safeStorage). */
const session = {
  get(key: string): string | null {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      sessionStorage.setItem(key, value);
    } catch {
      /* storage blocked */
    }
  },
  remove(key: string): void {
    try {
      sessionStorage.removeItem(key);
    } catch {
      /* storage blocked */
    }
  },
};

/** Rounds the chart's top value up to 4, 10, 20, 50, 100… so the half-way grid label is a whole number. */
function niceMax(v: number): number {
  if (v <= 4) return 4;
  if (v <= 10) return 10;
  const pow = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 5, 10]) if (m * pow >= v) return m * pow;
  return 10 * pow;
}
