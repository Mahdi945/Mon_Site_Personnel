import { Component, ElementRef, HostListener, NgZone, OnDestroy, OnInit, ViewChild, computed, signal } from '@angular/core';
import { LangCode, LanguageService } from '../../core/language.service';
import { ThemeService } from '../../core/theme.service';

export const NAV_SECTIONS = ['home', 'about', 'skills', 'experience', 'projects', 'contact'] as const;

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent implements OnInit, OnDestroy {
  readonly sections = NAV_SECTIONS;
  readonly active = signal<string>('home');
  readonly scrolled = signal(false);
  readonly menuOpen = signal(false);
  readonly langOpen = signal(false);
  @ViewChild('progress', { static: true }) progressRef?: ElementRef<HTMLElement>;
  private scrollFrame = 0;

  /** Brand name typed out like a terminal command (on load and on hover). */
  readonly brand = 'Mehdi.Bey';
  private readonly dot = this.brand.indexOf('.');
  readonly typedLen = signal(0);
  readonly typing = signal(false);
  readonly brandFirst = computed(() => this.brand.slice(0, Math.min(this.typedLen(), this.dot)));
  readonly brandDot = computed(() => this.typedLen() > this.dot);
  readonly brandRest = computed(() => this.brand.slice(this.dot + 1, Math.max(this.typedLen(), this.dot + 1)));

  private observer?: IntersectionObserver;
  private typeTimers: number[] = [];

  constructor(
    public lang: LanguageService,
    public theme: ThemeService,
    private host: ElementRef<HTMLElement>,
    private zone: NgZone,
  ) {}

  ngOnInit(): void {
    this.onScroll();
    // Scroll fires many times per frame: handle it outside Angular, once per frame,
    // and only re-enter the zone when the "scrolled" state actually flips.
    this.zone.runOutsideAngular(() => window.addEventListener('scroll', this.onScrollEvent, { passive: true }));
    this.typeBrand(450);
    // Scroll-spy: highlight the section that crosses the middle of the viewport.
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) this.zone.run(() => this.active.set(entry.target.id));
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    // Sections are rendered after the navbar, so wait one tick.
    setTimeout(() => {
      for (const id of this.sections) {
        const el = document.getElementById(id);
        if (el) this.observer?.observe(el);
      }
    });
  }

  private readonly onScrollEvent = () => {
    if (this.scrollFrame) return;
    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      this.onScroll();
    });
  };

  private onScroll(): void {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, y / max) : 0;
    const bar = this.progressRef?.nativeElement;
    if (bar) bar.style.transform = `scaleX(${p})`;
    const scrolled = y > 12;
    if (scrolled !== this.scrolled()) this.zone.run(() => this.scrolled.set(scrolled));
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.langOpen.set(false);
      this.menuOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.langOpen.set(false);
    this.menuOpen.set(false);
  }

  navigate(id: string): void {
    this.menuOpen.set(false);
    this.active.set(id);
  }

  toggleMenu(): void {
    this.menuOpen.update((v) => !v);
    this.langOpen.set(false);
  }

  toggleLang(): void {
    this.langOpen.update((v) => !v);
  }

  setLang(code: LangCode): void {
    this.lang.use(code);
    this.langOpen.set(false);
  }

  /** Re-type the name when the pointer enters the logo (ignored while typing). */
  retypeBrand(): void {
    if (!this.typing()) this.typeBrand(0);
  }

  private typeBrand(startDelay: number): void {
    this.typeTimers.forEach(clearTimeout);
    this.typeTimers = [];
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      this.typedLen.set(this.brand.length);
      return;
    }
    this.typing.set(true);
    this.typedLen.set(0);
    let t = startDelay;
    for (let i = 1; i <= this.brand.length; i++) {
      t += i === this.dot + 1 ? 220 : 85 + Math.random() * 70; // small pause on the dot, human-like rhythm
      this.typeTimers.push(window.setTimeout(() => this.typedLen.set(i), t));
    }
    // keep the caret blinking a moment, then hide it
    this.typeTimers.push(window.setTimeout(() => this.typing.set(false), t + 2200));
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.onScrollEvent);
    cancelAnimationFrame(this.scrollFrame);
    this.observer?.disconnect();
    this.typeTimers.forEach(clearTimeout);
  }
}
