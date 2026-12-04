import { DOCUMENT } from '@angular/common';
import { Inject, Injectable, computed, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { safeStorage } from './storage';

export interface Language {
  code: LangCode;
  label: string;
  rtl?: boolean;
}

export type LangCode = 'en' | 'de' | 'fr' | 'es' | 'tr' | 'ar';

export const LANGUAGES: Language[] = [
  { code: 'en', label: 'English' },
  { code: 'de', label: 'Deutsch' },
  { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'ar', label: 'العربية', rtl: true },
];

const STORAGE_KEY = 'language';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly languages = LANGUAGES;
  readonly current = signal<LangCode>('en');
  readonly isRtl = computed(() => this.current() === 'ar');

  /** The CV PDF that matches the selected language. */
  readonly cvUrl = computed(() => `assets/cv/Mehdi_Bey_CV_${this.current().toUpperCase()}.pdf`);

  constructor(
    private translate: TranslateService,
    @Inject(DOCUMENT) private document: Document,
  ) {
    const codes = LANGUAGES.map((l) => l.code);
    this.translate.addLangs(codes);
    this.translate.setDefaultLang('en');

    // Priority: ?lang=de in the URL (handy for sharing) > saved choice > browser language > English
    const fromUrl = new URLSearchParams(window.location.search).get('lang') as LangCode | null;
    const saved = safeStorage.get(STORAGE_KEY) as LangCode | null;
    const browser = this.translate.getBrowserLang() as LangCode | undefined;
    const initial = [fromUrl, saved, browser].find((c): c is LangCode => !!c && codes.includes(c)) ?? 'en';
    this.use(initial);
  }

  use(code: LangCode): void {
    this.current.set(code);
    this.translate.use(code);
    safeStorage.set(STORAGE_KEY, code);
    const html = this.document.documentElement;
    html.lang = code;
    html.dir = code === 'ar' ? 'rtl' : 'ltr';
  }
}
