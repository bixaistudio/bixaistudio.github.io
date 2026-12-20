export type Theme = "light" | "dark";

const KEY = "bixai-theme";

export function getStoredTheme(): Theme | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* storage unavailable: theme still applies for this page view */
  }
}

export function toggleTheme(): Theme {
  const next: Theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  applyTheme(next);
  return next;
}

/** Runs inline in <head> before paint. Never throws; light by default (owner decision, 2026-12-19); a visitor's own choice wins. */
export const INLINE_THEME_SNIPPET = `(function(){var t="light";try{var s=localStorage.getItem("${KEY}");if(s==="light"||s==="dark"){t=s}}catch(e){}document.documentElement.dataset.theme=t})();`;
