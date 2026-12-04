import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit } from '@angular/core';

/** Animates a number from 0 to `appCountUp` when it becomes visible. */
@Directive({ selector: '[appCountUp]' })
export class CountUpDirective implements OnInit, OnDestroy {
  @Input('appCountUp') target = 0;
  @Input() countSuffix = '';
  @Input() countDuration = 1400;
  private observer?: IntersectionObserver;

  constructor(private el: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngOnInit(): void {
    const node = this.el.nativeElement;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      node.textContent = `${this.target}${this.countSuffix}`;
      return;
    }
    node.textContent = `0${this.countSuffix}`;
    this.observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        this.observer?.disconnect();
        this.zone.runOutsideAngular(() => this.animate(node));
      }
    });
    this.observer.observe(node);
  }

  private animate(node: HTMLElement): void {
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / this.countDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      node.textContent = `${Math.round(this.target * eased)}${this.countSuffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
