import { Component, computed, signal } from '@angular/core';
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

  readonly visible = computed<Project[]>(() => {
    const f = this.filter();
    return f === 'ALL' ? PROJECTS : PROJECTS.filter((p) => p.categories.includes(f));
  });

  count(f: Filter): number {
    return f === 'ALL' ? PROJECTS.length : PROJECTS.filter((p) => p.categories.includes(f)).length;
  }
}
