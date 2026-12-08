import { Component, computed, inject, signal } from '@angular/core';
import { AnalyticsService } from '../../core/analytics.service';
import { PROFILE, PROJECTS, Project, ProjectCategory } from '../../data/portfolio.data';

type Filter = 'ALL' | ProjectCategory;

@Component({
  selector: 'app-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.css'],
})
export class ProjectsComponent {
  readonly github = PROFILE.github;
  readonly filters: Filter[] = ['ALL', 'DATA', 'WEB', 'OTHER'];
  readonly filter = signal<Filter>('ALL');
  private readonly analytics = inject(AnalyticsService);

  readonly visible = computed<Project[]>(() => {
    const f = this.filter();
    return f === 'ALL' ? PROJECTS : PROJECTS.filter((p) => p.categories.includes(f));
  });

  /**
   * Ids of the cards shown half-row wide (3 of 6 grid columns); all others take a third (2 columns).
   * Featured projects come first and pair up; the normal cards after them are sized so that
   * no row is left with a single card, whatever filter is active.
   */
  readonly wide = computed<Set<string>>(() => {
    const list = this.visible();
    const featured = list.filter((p) => p.featured);
    const rest = list.filter((p) => !p.featured);
    const wide = new Set(featured.map((p) => p.id));

    // an odd number of featured cards: the first normal card completes their last row
    if (featured.length % 2 === 1 && rest.length) wide.add(rest.shift()!.id);

    // rows of three; a leftover of one or two cards is turned into rows of two
    const leftover = rest.length % 3;
    const take = leftover === 1 ? Math.min(4, rest.length) : leftover === 2 ? 2 : 0;
    rest.slice(rest.length - take).forEach((p) => wide.add(p.id));
    return wide;
  });

  setFilter(f: Filter): void {
    this.filter.set(f);
    this.analytics.track('filter', f);
  }

  count(f: Filter): number {
    return f === 'ALL' ? PROJECTS.length : PROJECTS.filter((p) => p.categories.includes(f)).length;
  }
}
