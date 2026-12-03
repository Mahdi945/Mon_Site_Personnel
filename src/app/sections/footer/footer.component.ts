import { Component } from '@angular/core';
import { SOCIALS } from '../../data/portfolio.data';
import { NAV_SECTIONS } from '../navbar/navbar.component';

@Component({
  selector: 'app-footer',
  template: `
    <footer class="footer">
      <div class="container inner">
        <div class="brand">
          <span class="mark">MB</span>
          <div>
            <strong>Mehdi Bey</strong>
            <small class="muted">{{ 'FOOTER.TAGLINE' | translate }}</small>
          </div>
        </div>

        <nav class="links" [attr.aria-label]="'FOOTER.NAV' | translate">
          @for (id of sections; track id) {
            <a [href]="'#' + id">{{ 'NAV.' + id.toUpperCase() | translate }}</a>
          }
        </nav>

        <div class="socials">
          @for (s of socials; track s.label) {
            <a class="icon-btn" [href]="s.href" target="_blank" rel="noopener" [attr.aria-label]="s.label">
              <i [class]="s.icon"></i>
            </a>
          }
        </div>
      </div>
      <div class="container bottom muted">
        <span>© {{ year }} Mehdi Bey · {{ 'FOOTER.BUILT' | translate }}</span>
        <a href="#home" class="top">{{ 'FOOTER.TOP' | translate }} <i class="fa-solid fa-arrow-up"></i></a>
      </div>
    </footer>
  `,
  styles: [
    `
      .footer {
        border-top: 1px solid var(--border);
        padding-top: 3rem;
        margin-top: 2rem;
      }
      .inner {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 1.5rem;
      }
      .brand { display: flex; align-items: center; gap: 0.8rem; }
      .brand strong { display: block; font-family: var(--font-display); color: var(--text-strong); }
      .brand small { font-size: 0.82rem; }
      .mark {
        display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px;
        font-family: var(--font-display); font-weight: 700; color: #06121a; background: var(--gradient);
      }
      .links { display: flex; flex-wrap: wrap; gap: 0.25rem 1.25rem; }
      .links a { font-size: 0.9rem; color: var(--muted); }
      .links a:hover { color: var(--accent); }
      .socials { display: flex; gap: 0.5rem; }
      .bottom {
        display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1rem;
        padding-block: 1.5rem 2rem; margin-top: 2rem; border-top: 1px solid var(--border); font-size: 0.85rem;
      }
      .top:hover { color: var(--accent); }
    `,
  ],
})
export class FooterComponent {
  readonly sections = NAV_SECTIONS;
  readonly socials = SOCIALS;
  readonly year = new Date().getFullYear();
}
