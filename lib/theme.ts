export const THEMES = ["light", "dusk"] as const;
export type Theme = (typeof THEMES)[number];

export const DEFAULT_THEME: Theme = "dusk";

const STORAGE_KEY = "theme";
const listeners = new Set<() => void>();

/**
 * Runs in <head> before the first paint, so a returning visitor never sees the
 * default style flash. The DOM attribute is the only source of truth afterwards.
 */
export const themeScript = `try{var t=localStorage.getItem(${JSON.stringify(STORAGE_KEY)});if(${JSON.stringify(THEMES)}.includes(t))document.documentElement.dataset.theme=t}catch{}`;

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dusk";
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked. The style still changes for this visit.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeToTheme(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
