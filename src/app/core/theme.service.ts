import { DOCUMENT } from '@angular/common';
import { Inject, Injectable, signal } from '@angular/core';
import { safeStorage } from './storage';

export type Theme = 'dark' | 'light';
const STORAGE_KEY = 'theme';

/** Browser UI colour (mobile address bar) per theme; matches --bg in styles.css. */
const THEME_COLOR: Record<Theme, string> = { dark: '#0e0a1a', light: '#fff9f4' };

const isTheme = (v: unknown): v is Theme => v === 'dark' || v === 'light';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<Theme>('dark');

  constructor(@Inject(DOCUMENT) private document: Document) {
    const fromUrl = new URLSearchParams(window.location.search).get('theme');
    const saved = safeStorage.get(STORAGE_KEY);
    const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches;
    const initial = isTheme(fromUrl) ? fromUrl : isTheme(saved) ? saved : prefersLight ? 'light' : 'dark';
    this.apply(initial);
  }

  toggle(): void {
    this.apply(this.theme() === 'dark' ? 'light' : 'dark');
  }

  private apply(theme: Theme): void {
    this.theme.set(theme);
    this.document.documentElement.dataset['theme'] = theme;
    this.document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
    safeStorage.set(STORAGE_KEY, theme);
  }
}
