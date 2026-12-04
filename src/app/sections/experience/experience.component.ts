import { Component } from '@angular/core';
import { LanguageService } from '../../core/language.service';
import { EDUCATION, WORK } from '../../data/portfolio.data';

@Component({
  selector: 'app-experience',
  templateUrl: './experience.component.html',
  styleUrls: ['./experience.component.css'],
})
export class ExperienceComponent {
  readonly work = WORK;
  readonly education = EDUCATION;

  constructor(public lang: LanguageService) {}

  range(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i);
  }
}
