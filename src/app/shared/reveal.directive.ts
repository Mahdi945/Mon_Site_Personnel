import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit } from '@angular/core';

/** Length of the .reveal transition in styles.css, plus a small margin. */
const REVEAL_MS = 900;

/**
 * Fades/slides an element in the first time it scrolls into view.
 * Usage: <div appReveal [revealDelay]="100">
 *
 * Once the entrance is over, the `reveal` class and the delay are removed again:
 * otherwise `.reveal`'s transition would override the element's own one (e.g. the
 * hover effect of `.card`) and every later hover would lag by the stagger delay.
 * `is-visible` stays so styles can still key off it.
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective implements OnInit, OnDestroy {
  @Input() revealDelay = 0;
  private observer?: IntersectionObserver;
  private cleanup?: ReturnType<typeof setTimeout>;

  constructor(
    private el: ElementRef<HTMLElement>,
    private zone: NgZone,
  ) {}

  ngOnInit(): void {
    const node = this.el.nativeElement;
    if (!('IntersectionObserver' in window)) {
      node.classList.add('is-visible');
      return;
    }
    node.classList.add('reveal');
    node.style.transitionDelay = `${this.revealDelay}ms`;

    this.zone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          this.observer?.disconnect();
          node.classList.add('is-visible');
          this.cleanup = setTimeout(() => {
            node.classList.remove('reveal');
            node.style.transitionDelay = '';
          }, this.revealDelay + REVEAL_MS);
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
      );
      this.observer.observe(node);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    clearTimeout(this.cleanup);
  }
}
