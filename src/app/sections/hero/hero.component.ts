import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { LanguageService } from '../../core/language.service';
import { SOCIALS, WORK } from '../../data/portfolio.data';

@Component({
  selector: 'app-hero',
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.css'],
})
export class HeroComponent implements AfterViewInit, OnDestroy {
  @ViewChild('typedText', { static: true }) typedRef!: ElementRef<HTMLElement>;

  readonly socials = SOCIALS;
  /** All roles as one sentence for screen readers (the animated text is hidden from them). */
  readonly rolesText = signal('');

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
  private visibility?: IntersectionObserver;
  private onScreen = true;
  private readonly reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  private readonly onPageVisibility = () => this.resume();

  constructor(
    public lang: LanguageService,
    private translate: TranslateService,
    private zone: NgZone,
    private host: ElementRef<HTMLElement>,
  ) {}

  /**
   * The typewriter writes straight into the DOM outside Angular's zone: updating a
   * binding every 35–70 ms would re-run change detection for the whole page forever.
   * It also pauses while the hero is off-screen or the tab is hidden.
   */
  ngAfterViewInit(): void {
    this.sub = this.translate.stream('HERO.ROLES').subscribe((roles: string[] | string) => {
      this.roles = Array.isArray(roles) ? roles : [];
      this.rolesText.set(this.roles.join(', '));
      this.roleIndex = 0;
      this.charIndex = 0;
      this.deleting = false;
      clearTimeout(this.timer);
      this.timer = undefined;
      if (this.reduced) {
        this.write(this.roles[0] ?? '');
      } else {
        this.write('');
        this.resume();
      }
    });

    if (this.reduced) return;
    this.zone.runOutsideAngular(() => {
      document.addEventListener('visibilitychange', this.onPageVisibility);
      if ('IntersectionObserver' in window) {
        this.visibility = new IntersectionObserver(([entry]) => {
          this.onScreen = entry.isIntersecting;
          this.resume();
        });
        this.visibility.observe(this.host.nativeElement);
      }
    });
  }

  /** (Re)start the loop if it is allowed to run and not already scheduled. */
  private resume(): void {
    if (this.timer !== undefined || !this.onScreen || document.hidden || !this.roles.length) return;
    this.zone.runOutsideAngular(() => this.schedule(0));
  }

  private schedule(delay: number): void {
    this.timer = setTimeout(() => {
      this.timer = undefined;
      if (this.onScreen && !document.hidden) this.tick();
    }, delay);
  }

  private tick(): void {
    const role = this.roles[this.roleIndex];
    if (!role) return;

    this.charIndex += this.deleting ? -1 : 1;
    this.write(role.slice(0, this.charIndex));

    let delay = this.deleting ? 35 : 70;
    if (!this.deleting && this.charIndex >= role.length) {
      delay = 1900;
      this.deleting = true;
    } else if (this.deleting && this.charIndex <= 0) {
      this.deleting = false;
      this.roleIndex = (this.roleIndex + 1) % this.roles.length;
      delay = 350;
    }
    this.schedule(delay);
  }

  private write(text: string): void {
    this.typedRef.nativeElement.textContent = text;
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
    this.sub?.unsubscribe();
    this.visibility?.disconnect();
    document.removeEventListener('visibilitychange', this.onPageVisibility);
  }
}
