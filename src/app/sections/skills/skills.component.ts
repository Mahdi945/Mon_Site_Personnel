import { Component } from '@angular/core';
import { SKILL_GROUPS } from '../../data/portfolio.data';

@Component({
  selector: 'app-skills',
  templateUrl: './skills.component.html',
  styleUrls: ['./skills.component.css'],
})
export class SkillsComponent {
  readonly groups = SKILL_GROUPS;
  readonly soft = ['RELIABLE', 'STRUCTURED', 'INITIATIVE', 'TEAM'];

  /** All skills, used for the infinite marquee. */
  readonly marquee = SKILL_GROUPS.flatMap((g) => g.skills).filter((s) => !!s.icon);
}
