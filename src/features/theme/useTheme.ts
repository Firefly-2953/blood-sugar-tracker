import { useEffect, useState } from 'react';

export type ThemePreference = 'light' | 'dark';

const THEME_STORAGE_KEY = 'blood-sugar-tracker-theme';

type InitialThemeState = {
  theme: ThemePreference;
  hasSavedPreference: boolean;
};

function getSystemTheme(): ThemePreference {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function getInitialTheme(): InitialThemeState {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

  if (savedTheme === 'light' || savedTheme === 'dark') {
    return {
      theme: savedTheme,
      hasSavedPreference: true,
    };
  }

  return {
    theme: getSystemTheme(),
    hasSavedPreference: false,
  };
}

export function useTheme() {
  const [themeState, setThemeState] = useState<InitialThemeState>(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = themeState.theme;
  }, [themeState.theme]);

  useEffect(() => {
    if (themeState.hasSavedPreference) {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    function handleSystemThemeChange() {
      setThemeState({
        theme: getSystemTheme(),
        hasSavedPreference: false,
      });
    }

    mediaQuery.addEventListener('change', handleSystemThemeChange);

    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange);
    };
  }, [themeState.hasSavedPreference]);

  function toggleTheme() {
    setThemeState((currentThemeState) => {
      const nextTheme =
        currentThemeState.theme === 'light' ? 'dark' : 'light';

      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);

      return {
        theme: nextTheme,
        hasSavedPreference: true,
      };
    });
  }

  return {
    theme: themeState.theme,
    toggleTheme,
  };
}
