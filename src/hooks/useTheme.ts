import { useCallback, useEffect } from "react";
import { STORAGE_KEYS } from "../config";
import type { ThemePreference } from "../types";
import { usePersistentState } from "./usePersistentState";

export function useTheme(): {
  theme: ThemePreference;
  toggle: () => void;
  setTheme: (theme: ThemePreference) => void;
} {
  const [theme, setTheme] = usePersistentState<ThemePreference>(STORAGE_KEYS.theme, "dark");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#07090c" : "#f7f8f3");
    }
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((previous) => (previous === "dark" ? "light" : "dark"));
  }, [setTheme]);

  return { theme, toggle, setTheme };
}
