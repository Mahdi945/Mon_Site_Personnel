import { AfterViewInit, Component, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { take } from 'rxjs';
import { AnalyticsService } from './core/analytics.service';
import { LanguageService } from './core/language.service';
import { SeoService } from './core/seo.service';
import { ThemeService } from './core/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent implements AfterViewInit {
  // LanguageService/ThemeService are injected here so language (incl. RTL) and theme
  // are applied before the sections render; SeoService keeps title/meta in the current language.
  constructor(
    _lang: LanguageService,
    _theme: ThemeService,
    _seo: SeoService,
    private translate: TranslateService,
  ) {}

  private readonly analytics = inject(AnalyticsService);

  /**
   * The sections only exist after Angular renders, so the browser's own jump to
   * "#section" on page load misses. Re-do it once the texts are loaded.
   */
  ngAfterViewInit(): void {
    this.analytics.observeSections();
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    this.translate
      .get('NAV.HOME')
      .pipe(take(1))
      .subscribe(() => {
        setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior }), 50);
      });
  }
}
