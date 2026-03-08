import { useState, useEffect, useCallback } from "react";

const THEME_KEY = "tourde_theme";
const DARK = "dark";
const LIGHT = "light";

/**
 * useTheme
 *
 * Reads theme from localStorage on mount.
 * Falls back to system preference if no stored value.
 * Writes to localStorage and toggles data-theme on <html> on every change.
 *
 * Usage:
 *   const { theme, toggleTheme, isDark } = useTheme()
 */
export function useTheme() {
  const getInitialTheme = () => {
    // 1. Check localStorage first
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === DARK || stored === LIGHT) return stored;

    // 2. Fall back to system preference
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) return DARK;

    // 3. Default to dark (app default)
    return DARK;
  };

  const [theme, setTheme] = useState(getInitialTheme);

  // Apply theme to <html> and persist whenever theme changes
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === DARK ? LIGHT : DARK));
  }, []);

  return {
    theme,
    isDark: theme === DARK,
    isLight: theme === LIGHT,
    toggleTheme,
  };
}
