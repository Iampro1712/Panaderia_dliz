import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'system',
  setTheme: () => {},
  isDark: false,
});

export const useTheme = () => useContext(ThemeContext);

const getSystemDark = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;

const applyDark = (dark: boolean) => {
  document.documentElement.classList.toggle('dark', dark);
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem('theme') as ThemeMode) ?? 'system';
  });

  const [isDark, setIsDark] = useState(() => {
    const saved = (localStorage.getItem('theme') as ThemeMode) ?? 'system';
    return saved === 'dark' || (saved === 'system' && getSystemDark());
  });

  const setTheme = (t: ThemeMode) => {
    localStorage.setItem('theme', t);
    setThemeState(t);
  };

  useEffect(() => {
    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = (e: MediaQueryListEvent) => {
        setIsDark(e.matches);
        applyDark(e.matches);
      };
      mq.addEventListener('change', handler);
      setIsDark(mq.matches);
      applyDark(mq.matches);
      return () => mq.removeEventListener('change', handler);
    } else {
      const dark = theme === 'dark';
      setIsDark(dark);
      applyDark(dark);
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
};
