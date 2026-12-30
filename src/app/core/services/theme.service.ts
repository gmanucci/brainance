import { Injectable, signal, computed, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type Theme = 'light' | 'dark';

const THEME_COLORS: Record<Theme, string> = {
  // iOS 26 “Liquid Glass” top-bar tints — slightly translucent-looking
  // values that match the navbar surface color so the iOS status bar
  // blends seamlessly with the in-app glass top bar.
  light: '#f6f7fb',
  dark: '#0b1220',
};

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'brainance-theme';

  private readonly systemTheme = signal<Theme>('light');
  /** Explicit user choice; null means "follow the system preference". */
  private readonly override = signal<Theme | null>(null);

  readonly theme = computed<Theme>(() => this.override() ?? this.systemTheme());

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const readSystem = () => this.systemTheme.set(darkQuery.matches ? 'dark' : 'light');
      readSystem();
      darkQuery.addEventListener('change', readSystem);

      const readStored = () => this.override.set(this.getStoredTheme());
      readStored();
      // Follow changes made in other tabs (key is null on localStorage.clear())
      window.addEventListener('storage', (e) => {
        if (e.key === this.storageKey || e.key === null) readStored();
      });
    }

    effect(() => {
      const t = this.theme();
      if (isPlatformBrowser(this.platformId)) {
        document.documentElement.setAttribute('data-theme', t);
        const metaColorScheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
        if (metaColorScheme) {
          metaColorScheme.content = this.override() ?? 'light dark';
        }
        // Keep iOS status-bar / safe-area background in sync with the theme
        const metaThemeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
        if (metaThemeColor) {
          metaThemeColor.content = THEME_COLORS[t];
        }
      }
    });
  }

  toggle() {
    const target: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    // Going back to what the system already uses undoes the override instead of
    // pinning it, so the site keeps following later system changes.
    const override = target === this.systemTheme() ? null : target;
    this.override.set(override);
    if (override) {
      localStorage.setItem(this.storageKey, override);
    } else {
      localStorage.removeItem(this.storageKey);
    }
  }

  private getStoredTheme(): Theme | null {
    const stored = localStorage.getItem(this.storageKey);
    return stored === 'dark' || stored === 'light' ? stored : null;
  }
}
