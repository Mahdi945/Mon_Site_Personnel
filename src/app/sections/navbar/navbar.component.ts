import { Component, ElementRef, HostListener, NgZone, OnDestroy, OnInit, signal } from '@angular/core';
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
  readonly progress = signal(0);

  private observer?: IntersectionObserver;

  constructor(
    public lang: LanguageService,
    public theme: ThemeService,
    private host: ElementRef<HTMLElement>,
    private zone: NgZone,
  ) {}

  ngOnInit(): void {
    this.onScroll();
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

  @HostListener('window:scroll')
  onScroll(): void {
    const y = window.scrollY;
    this.scrolled.set(y > 12);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    this.progress.set(max > 0 ? Math.min(1, y / max) : 0);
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

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
