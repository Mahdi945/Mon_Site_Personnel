import { Component, NgZone, OnDestroy, OnInit, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { LanguageService } from '../../core/language.service';
import { SOCIALS, WORK } from '../../data/portfolio.data';

@Component({
  selector: 'app-hero',
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.css'],
})
export class HeroComponent implements OnInit, OnDestroy {
  readonly socials = SOCIALS;
  readonly typed = signal('');

  readonly stats = [
    { value: WORK.length, suffix: '', key: 'EXPERIENCE' },
    { value: 10, suffix: '+', key: 'PROJECTS' },
    { value: 4, suffix: '', key: 'LANGUAGES' },
    { value: 8, suffix: '%', key: 'ERROR' },
  ];

  private roles: string[] = [];
  private roleIndex = 0;
  private charIndex = 0;
  private deleting = false;
  private timer?: ReturnType<typeof setTimeout>;
  private sub?: Subscription;

  constructor(
    public lang: LanguageService,
    private translate: TranslateService,
    private zone: NgZone,
  ) {}

  ngOnInit(): void {
    this.sub = this.translate.stream('HERO.ROLES').subscribe((roles: string[] | string) => {
      this.roles = Array.isArray(roles) ? roles : [];
      this.roleIndex = 0;
      this.charIndex = 0;
      this.deleting = false;
      clearTimeout(this.timer);
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        this.typed.set(this.roles[0] ?? '');
      } else {
        this.tick();
      }
    });
  }

  private tick(): void {
    const role = this.roles[this.roleIndex];
    if (!role) return;

    this.charIndex += this.deleting ? -1 : 1;
    this.typed.set(role.slice(0, this.charIndex));

    let delay = this.deleting ? 35 : 70;
    if (!this.deleting && this.charIndex === role.length) {
      delay = 1900;
      this.deleting = true;
    } else if (this.deleting && this.charIndex === 0) {
      this.deleting = false;
      this.roleIndex = (this.roleIndex + 1) % this.roles.length;
      delay = 350;
    }
    this.timer = setTimeout(() => this.tick(), delay);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
    this.sub?.unsubscribe();
  }
}
