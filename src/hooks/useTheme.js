import { useState } from "react";

const STORAGE_KEY = "theme";
const DARK_CLASS = "dark-theme";

/** Apply the saved theme (or the system preference) before the first render. */
export function applyInitialTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  if (saved === "dark" || (!saved && prefersDark)) {
    document.body.classList.add(DARK_CLASS);
  }
}

export function useTheme() {
  const [dark, setDark] = useState(() => document.body.classList.contains(DARK_CLASS));

  const toggle = () => {
    const next = !dark;
    document.body.classList.toggle(DARK_CLASS, next);
    localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    setDark(next);
  };

  return { dark, toggle };
}
