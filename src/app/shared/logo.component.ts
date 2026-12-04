import { Component, Input } from '@angular/core';

/**
 * Animated "MB" monogram: the right leg of the M is also the spine of the B,
 * so the whole mark is one continuous stroke. On load the stroke draws itself,
 * the three peaks of the M pulse like neurons and a data signal keeps travelling
 * along the letters. All motion stops for prefers-reduced-motion.
 */
@Component({
  selector: 'app-logo',
  standalone: false,
  template: `
    <span class="tile" [style.--size.px]="size">
      <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <path class="trail" [attr.d]="path" pathLength="100" />
        <path class="stroke" [attr.d]="path" pathLength="100" />
        <circle class="node n1" cx="10" cy="14" r="2.4" />
        <circle class="node n2" cx="18" cy="25" r="2.4" />
        <circle class="node n3" cx="26" cy="14" r="2.4" />
        @if (animated) {
          <circle class="signal" r="2.1" opacity="0">
            <set attributeName="opacity" to="1" begin="1.3s" />
            <animateMotion [attr.path]="path" dur="3.6s" begin="1.3s" repeatCount="indefinite" calcMode="paced" />
          </circle>
        }
      </svg>
    </span>
  `,
  styles: [
    `
      :host { display: inline-flex; }

      .tile {
        --size: 40px;
        position: relative;
        display: grid;
        place-items: center;
        width: var(--size);
        height: var(--size);
        border-radius: 30%;
        background: var(--gradient-btn);
        background-size: 220% 220%;
        box-shadow: var(--glow);
        animation: hue 7s ease-in-out infinite alternate;
        transition: transform 0.45s var(--ease);
        overflow: hidden;
      }

      /* soft glossy highlight */
      .tile::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: radial-gradient(120% 80% at 20% 0%, rgba(255, 255, 255, 0.35), transparent 55%);
        pointer-events: none;
      }

      svg { width: 82%; height: 82%; overflow: visible; }

      .trail,
      .stroke {
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      .trail { stroke: rgba(255, 255, 255, 0.28); stroke-width: 3.4; }

      .stroke {
        stroke: var(--on-accent);
        stroke-width: 3.4;
        stroke-dasharray: 100;
        stroke-dashoffset: 100;
        animation: draw 1.3s var(--ease) 0.15s forwards;
      }

      .node {
        fill: var(--on-accent);
        transform-box: fill-box;
        transform-origin: center;
        animation: pulse 2.4s ease-in-out infinite;
      }
      .n2 { animation-delay: 0.3s; }
      .n3 { animation-delay: 0.6s; }

      .signal {
        fill: var(--sun);
        filter: drop-shadow(0 0 2.5px var(--sun)) drop-shadow(0 0 5px var(--on-accent));
      }

      :host-context(a:hover) .tile,
      :host-context(a:focus-visible) .tile { transform: rotate(-8deg) scale(1.06); }

      @keyframes draw { to { stroke-dashoffset: 0; } }

      @keyframes pulse {
        0%, 100% { transform: scale(1); opacity: 0.95; }
        50% { transform: scale(1.45); opacity: 0.6; }
      }

      @keyframes hue {
        0% { background-position: 0% 50%; }
        100% { background-position: 100% 50%; }
      }

      @media (prefers-reduced-motion: reduce) {
        .stroke { stroke-dashoffset: 0; animation: none; }
        .node, .tile { animation: none; }
      }
    `,
  ],
})
export class LogoComponent {
  @Input() size = 40;

  /** M (10..26) + B whose spine is the M's right leg; one continuous stroke. */
  readonly path = 'M10 34V14L18 25L26 14V34H32A5 5 0 0 0 32 24H26H31A5 5 0 0 0 31 14H26';

  readonly animated =
    typeof window === 'undefined' || !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
