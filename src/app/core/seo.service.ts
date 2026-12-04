import { DOCUMENT } from '@angular/common';
import { Inject, Injectable, effect } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { PROFILE } from '../data/portfolio.data';
import { LANGUAGES, LangCode, LanguageService } from './language.service';

/** Open Graph locale per site language. */
const OG_LOCALE: Record<LangCode, string> = {
  en: 'en_US',
  de: 'de_DE',
  fr: 'fr_FR',
  es: 'es_ES',
  tr: 'tr_TR',
  ar: 'ar_TN',
};

/** URL of a language version: English is the root, the others use ?lang=xx (see public/sitemap.xml). */
export function langUrl(code: LangCode): string {
  return code === 'en' ? `${PROFILE.site}/` : `${PROFILE.site}/?lang=${code}`;
}

/**
 * Keeps <title>, meta description, canonical URL and the social-preview tags in
 * the current language, so Google indexes each language version separately
 * (the matching hreflang links are static in src/index.html).
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  constructor(
    private lang: LanguageService,
    private translate: TranslateService,
    private title: Title,
    private meta: Meta,
    @Inject(DOCUMENT) private document: Document,
  ) {
    effect(() => this.setLanguageTags(this.lang.current()));

    this.translate.stream(['SEO.TITLE', 'SEO.DESCRIPTION']).subscribe((t: Record<string, string>) => {
      const title = t['SEO.TITLE'];
      const description = t['SEO.DESCRIPTION'];
      if (!title || title === 'SEO.TITLE') return; // texts not loaded yet: keep the static English tags
      this.title.setTitle(title);
      this.meta.updateTag({ name: 'description', content: description });
      this.meta.updateTag({ property: 'og:title', content: title });
      this.meta.updateTag({ property: 'og:description', content: description });
      this.meta.updateTag({ name: 'twitter:title', content: title });
      this.meta.updateTag({ name: 'twitter:description', content: description });
    });
  }

  private setLanguageTags(code: LangCode): void {
    const url = langUrl(code);
    let canonical = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.rel = 'canonical';
      this.document.head.appendChild(canonical);
    }
    canonical.href = url;
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:locale', content: OG_LOCALE[code] });
    for (const tag of this.meta.getTags('property="og:locale:alternate"')) this.meta.removeTagElement(tag);
    for (const l of LANGUAGES) {
      if (l.code !== code) this.meta.addTag({ property: 'og:locale:alternate', content: OG_LOCALE[l.code] });
    }
  }
}
