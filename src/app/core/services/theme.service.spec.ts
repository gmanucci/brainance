import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  const KEY = 'brainance-theme';
  let systemDark: boolean;
  let onSystemChange: () => void;
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    localStorage.clear();
    systemDark = false;
    window.matchMedia = (() => ({
      get matches() {
        return systemDark;
      },
      addEventListener: (_: string, cb: () => void) => (onSystemChange = cb),
    })) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    localStorage.clear();
  });

  it('follows the system preference, including later changes', () => {
    const service = TestBed.inject(ThemeService);
    expect(service.theme()).toBe('light');
    systemDark = true;
    onSystemChange();
    expect(service.theme()).toBe('dark');
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('stores an override and drops it when toggled back to the system theme', () => {
    const service = TestBed.inject(ThemeService);
    service.toggle();
    expect(service.theme()).toBe('dark');
    expect(localStorage.getItem(KEY)).toBe('dark');
    service.toggle();
    expect(service.theme()).toBe('light');
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('keeps an override when the system changes', () => {
    localStorage.setItem(KEY, 'light');
    const service = TestBed.inject(ThemeService);
    systemDark = true;
    onSystemChange();
    expect(service.theme()).toBe('light');
  });
});
