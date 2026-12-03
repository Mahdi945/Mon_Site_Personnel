import { DOCUMENT } from '@angular/common';
import { Inject, Injectable, signal } from '@angular/core';

export type Theme = 'dark' | 'light';
const STORAGE_KEY = 'theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<Theme>('dark');

  constructor(@Inject(DOCUMENT) private document: Document) {
    const fromUrl = new URLSearchParams(window.location.search).get('theme');
    const saved = (fromUrl === 'light' || fromUrl === 'dark' ? fromUrl : localStorage.getItem(STORAGE_KEY)) as Theme | null;
    const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches;
    this.apply(saved ?? (prefersLight ? 'light' : 'dark'));
  }

  toggle(): void {
    this.apply(this.theme() === 'dark' ? 'light' : 'dark');
  }

  private apply(theme: Theme): void {
    this.theme.set(theme);
    this.document.documentElement.dataset['theme'] = theme;
    localStorage.setItem(STORAGE_KEY, theme);
  }
}
