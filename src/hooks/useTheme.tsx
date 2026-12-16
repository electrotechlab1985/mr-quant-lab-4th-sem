import React, { createContext, useContext, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import type { ThemeMode } from '../types/user';
import { loadPreferences, savePreferences } from '../storage/prefs';

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState(() => loadPreferences());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', prefs.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', prefs.theme === 'dark' ? '#080F1E' : '#F4F7FB');
    }
    if (Capacitor.isNativePlatform()) {
      StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
      StatusBar.setStyle({
        style: prefs.theme === 'dark' ? Style.Dark : Style.Light
      }).catch(() => {});
      StatusBar.setBackgroundColor({
        color: prefs.theme === 'dark' ? '#080F1E' : '#EAEFF7'
      }).catch(() => {});
    }
    savePreferences(prefs);
  }, [prefs]);

  const setTheme = (theme: ThemeMode) => setPrefs((p) => ({ ...p, theme }));
  const toggleTheme = () => setPrefs((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }));
  const setSidebarCollapsed = (sidebarCollapsed: boolean) =>
    setPrefs((p) => ({ ...p, sidebarCollapsed }));

  return (
    <ThemeContext.Provider
      value={{
        theme: prefs.theme,
        toggleTheme,
        setTheme,
        sidebarCollapsed: prefs.sidebarCollapsed,
        setSidebarCollapsed
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
