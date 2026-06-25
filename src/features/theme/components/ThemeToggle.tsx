import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../useTheme';

type ThemeToggleProps = {
  variant?: 'icon' | 'setting';
};

export function ThemeToggle({ variant = 'icon' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDarkMode = theme === 'dark';
  const label = isDarkMode ? 'Dark mode' : 'Light mode';

  return (
    <button
      className={`theme-toggle ${
        variant === 'setting' ? 'theme-toggle--setting' : ''
      }`}
      type="button"
      onClick={toggleTheme}
      aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDarkMode ? (
        <Sun aria-hidden="true" size={17} />
      ) : (
        <Moon aria-hidden="true" size={17} />
      )}
      {variant === 'setting' ? <span>{label}</span> : null}
    </button>
  );
}
