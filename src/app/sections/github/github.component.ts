import { HttpClient } from '@angular/common/http';
import { Component, OnInit, computed, signal } from '@angular/core';
import { LanguageService } from '../../core/language.service';
import { PROFILE } from '../../data/portfolio.data';

interface Repo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  pushed_at: string;
  homepage: string | null;
  fork: boolean;
  stargazers_count: number;
}

interface LangShare {
  name: string;
  count: number;
  pct: number;
  color: string;
}

const CACHE_KEY = 'gh-repos-v1';
const CACHE_TTL = 1000 * 60 * 30; // 30 min – keeps us far below GitHub's anonymous rate limit

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  PHP: '#4F5D95',
  HTML: '#e34c26',
  CSS: '#663399',
  SCSS: '#c6538c',
  Twig: '#c1d026',
  Java: '#b07219',
  Other: '#64748b',
};

/**
 * Pulls the public repositories from the GitHub REST API in the browser
 * and turns them into a small live analytics panel.
 */
@Component({
  selector: 'app-github',
  templateUrl: './github.component.html',
  styleUrls: ['./github.component.css'],
})
export class GithubComponent implements OnInit {
  readonly profile = PROFILE;
  readonly repos = signal<Repo[]>([]);
  readonly state = signal<'loading' | 'ready' | 'error'>('loading');
  readonly fetchedAt = signal<Date | null>(null);

  readonly languages = computed<LangShare[]>(() => {
    const counts = new Map<string, number>();
    for (const r of this.repos()) {
      if (!r.language) continue;
      counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
    }
    const total = [...counts.values()].reduce((a, b) => a + b, 0) || 1;
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / total) * 1000) / 10,
        color: LANG_COLORS[name] ?? LANG_COLORS['Other'],
      }));
  });

  readonly recent = computed(() =>
    [...this.repos()]
      .filter((r) => r.name.toLowerCase() !== PROFILE.githubUser.toLowerCase())
      .sort((a, b) => b.pushed_at.localeCompare(a.pushed_at))
      .slice(0, 4),
  );

  readonly deployed = computed(() => this.repos().filter((r) => !!r.homepage).length);

  readonly activeThisYear = computed(() => {
    const year = new Date().getFullYear().toString();
    return this.repos().filter((r) => r.pushed_at.startsWith(year)).length;
  });

  constructor(private http: HttpClient, public lang: LanguageService) {}

  ngOnInit(): void {
    const cached = this.readCache();
    if (cached) {
      this.repos.set(cached.repos);
      this.fetchedAt.set(new Date(cached.at));
      this.state.set('ready');
      return;
    }
    this.http
      .get<Repo[]>(`https://api.github.com/users/${PROFILE.githubUser}/repos?per_page=100&sort=pushed`)
      .subscribe({
        next: (repos) => {
          const own = repos.filter((r) => !r.fork);
          this.repos.set(own);
          this.fetchedAt.set(new Date());
          this.state.set('ready');
          try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), repos: own }));
          } catch {
            /* storage full or disabled – ignore */
          }
        },
        error: () => this.state.set('error'),
      });
  }

  /** Start/end angles for the donut, as stroke-dasharray values on a circle with r=15.9155 (circumference 100). */
  readonly donut = computed(() => {
    let acc = 0;
    return this.languages().map((l) => {
      const seg = { color: l.color, dash: `${l.pct} ${100 - l.pct}`, offset: 25 - acc, name: l.name };
      acc += l.pct;
      return seg;
    });
  });

  relative(date: string): string {
    const diff = (new Date(date).getTime() - Date.now()) / 1000;
    const rtf = new Intl.RelativeTimeFormat(this.lang.current(), { numeric: 'auto' });
    const units: [Intl.RelativeTimeFormatUnit, number][] = [
      ['year', 31536000],
      ['month', 2592000],
      ['week', 604800],
      ['day', 86400],
      ['hour', 3600],
      ['minute', 60],
    ];
    for (const [unit, secs] of units) {
      if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit);
    }
    return rtf.format(0, 'minute');
  }

  private readCache(): { at: number; repos: Repo[] } | null {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const valid = typeof parsed?.at === 'number' && Array.isArray(parsed.repos);
      return valid && Date.now() - parsed.at < CACHE_TTL ? parsed : null;
    } catch {
      return null;
    }
  }
}
