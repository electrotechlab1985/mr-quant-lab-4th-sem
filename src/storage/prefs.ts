import type { ThemeMode, UserPreferences } from '../types/user';

const PREFS_KEY = 'mr_quant_prefs';

const DEFAULT_PREFS: UserPreferences = {
  theme: 'dark',
  sidebarCollapsed: false
};

export function detectInitialTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserPreferences>;
      if (parsed.theme === 'dark' || parsed.theme === 'light') {
        return parsed.theme;
      }
    }
    if (typeof window !== 'undefined' && window.matchMedia) {
      // Official default is Midnight Blue dark; respect explicit light OS preference only if no stored preference exists
      if (window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'light';
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return 'dark';
}

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) {
      return { ...DEFAULT_PREFS, theme: detectInitialTheme() };
    }
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      sidebarCollapsed: Boolean(parsed.sidebarCollapsed),
      reducedMotionOverride: parsed.reducedMotionOverride
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore quota/security errors
  }
}
