import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

/**
 * Lightweight animated "neural network / data points" background for the hero.
 * Runs outside Angular's zone, pauses when off-screen and respects reduced motion.
 */
@Component({
  selector: 'app-neural-bg',
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styles: [
    `:host { position: absolute; inset: 0; pointer-events: none; }
     canvas { width: 100%; height: 100%; display: block; }`,
  ],
})
export class NeuralBgComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx!: CanvasRenderingContext2D;
  private nodes: Node[] = [];
  private frame = 0;
  private running = false;
  private width = 0;
  private height = 0;
  private resizeObserver?: ResizeObserver;
  private visibilityObserver?: IntersectionObserver;
  private themeObserver?: MutationObserver;
  /** Theme colours as "r, g, b"; read once per theme change, not every frame. */
  private colors = { accent: '255, 122, 80', accent2: '178, 141, 255' };
  /** Pointer in viewport coordinates; converted to canvas coordinates once per frame. */
  private pointer = { x: -9999, y: -9999 };
  private mouse = { x: -9999, y: -9999 };
  private readonly onMove = (e: PointerEvent) => {
    this.pointer = { x: e.clientX, y: e.clientY };
  };

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.ctx = ctx;

    this.zone.runOutsideAngular(() => {
      this.readColors();
      this.themeObserver = new MutationObserver(() => {
        this.readColors();
        if (!this.running) this.draw();
      });
      this.themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(canvas);
      this.resize();

      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        this.draw();
        return;
      }
      window.addEventListener('pointermove', this.onMove, { passive: true });
      this.visibilityObserver = new IntersectionObserver(([entry]) => {
        entry.isIntersecting ? this.start() : this.stop();
      });
      this.visibilityObserver.observe(canvas);
    });
  }

  private readColors(): void {
    const styles = getComputedStyle(document.documentElement);
    this.colors = {
      accent: styles.getPropertyValue('--accent-rgb').trim() || '255, 122, 80',
      accent2: styles.getPropertyValue('--accent-2-rgb').trim() || '178, 141, 255',
    };
  }

  private resize(): void {
    const canvas = this.canvasRef.nativeElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const oldW = this.width;
    const oldH = this.height;
    this.width = canvas.clientWidth;
    this.height = canvas.clientHeight;
    canvas.width = this.width * dpr;
    canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Keep the existing nodes (scaled to the new size) so a resize doesn't make them jump.
    if (oldW && oldH) {
      for (const n of this.nodes) {
        n.x *= this.width / oldW;
        n.y *= this.height / oldH;
      }
    } else {
      this.nodes = []; // first real size: place the nodes from scratch
    }
    const count = Math.round(Math.min(90, Math.max(28, (this.width * this.height) / 16000)));
    if (this.nodes.length > count) this.nodes.length = count;
    while (this.nodes.length < count) {
      this.nodes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.8,
      });
    }
    this.draw();
  }

  private start(): void {
    if (this.running) return;
    this.running = true;
    const loop = () => {
      if (!this.running) return;
      this.update();
      this.draw();
      this.frame = requestAnimationFrame(loop);
    };
    this.frame = requestAnimationFrame(loop);
  }

  private stop(): void {
    this.running = false;
    cancelAnimationFrame(this.frame);
  }

  private update(): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    this.mouse = { x: this.pointer.x - rect.left, y: this.pointer.y - rect.top };
    for (const n of this.nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > this.width) n.vx *= -1;
      if (n.y < 0 || n.y > this.height) n.vy *= -1;
    }
  }

  private draw(): void {
    const { accent, accent2 } = this.colors;
    const ctx = this.ctx;
    const maxDist = 130;

    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = 0; i < this.nodes.length; i++) {
      const a = this.nodes[i];
      for (let j = i + 1; j < this.nodes.length; j++) {
        const b = this.nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d < maxDist) {
          ctx.strokeStyle = `rgba(${accent}, ${0.18 * (1 - d / maxDist)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      const md = Math.hypot(a.x - this.mouse.x, a.y - this.mouse.y);
      if (md < 170) {
        ctx.strokeStyle = `rgba(${accent2}, ${0.35 * (1 - md / 170)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(this.mouse.x, this.mouse.y);
        ctx.stroke();
      }
    }

    for (const n of this.nodes) {
      ctx.fillStyle = `rgba(${accent}, 0.75)`;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ngOnDestroy(): void {
    this.stop();
    this.resizeObserver?.disconnect();
    this.visibilityObserver?.disconnect();
    this.themeObserver?.disconnect();
    window.removeEventListener('pointermove', this.onMove);
  }
}
