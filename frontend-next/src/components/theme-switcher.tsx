'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { resolveTheme, themeCookie, themes, type Theme } from '../lib/themes';

const ThemeContext = createContext<{ theme: Theme; choose: (theme: Theme) => void } | null>(null);

export function ThemeProvider({ initialTheme, children }: { initialTheme: Theme; children: ReactNode }) {
  const [theme, setTheme] = useState(initialTheme);

  function choose(next: Theme) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${themeCookie}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  }

  return <ThemeContext.Provider value={{ theme, choose }}>{children}</ThemeContext.Provider>;
}

export function ThemeSwitcher() {
  const preference = useContext(ThemeContext);
  if (!preference) return null;

  return <label className="theme-switcher">
    <span><i className="pi pi-palette" aria-hidden="true" />Cambiar tema</span>
    <span className="theme-select">
      <select value={preference.theme} onChange={event => preference.choose(resolveTheme(event.target.value))}>
        {themes.map(theme => <option key={theme.id} value={theme.id}>{theme.label}</option>)}
      </select>
      <i className="pi pi-angle-down" aria-hidden="true" />
    </span>
  </label>;
}
