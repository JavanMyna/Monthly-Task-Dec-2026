import { playEffect } from "./audio";

export type Theme = "light" | "dark";
let initialized = false;
const key = "mynarcos-theme";
function systemTheme(): Theme {
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
export function setTheme(theme: Theme, persist = true): void {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.themeSource = persist ? "manual" : "system";
  root.style.colorScheme = theme;
  document
    .querySelectorAll<HTMLButtonElement>("[data-theme-toggle]")
    .forEach((button) =>
      button.setAttribute("aria-pressed", String(theme === "dark")),
    );
  if (persist) {
    try {
      localStorage.setItem(key, theme);
    } catch {}
  }
}
export function initThemeControls(): void {
  if (initialized) return;
  initialized = true;
  const root = document.documentElement;
  const theme = root.dataset.theme === "dark" ? "dark" : "light";
  document
    .querySelectorAll<HTMLButtonElement>("[data-theme-toggle]")
    .forEach((button) => {
      button.hidden = false;
      button.setAttribute("aria-pressed", String(theme === "dark"));
    });
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const toggle = event.target.closest("[data-theme-toggle]");
    if (!toggle || toggle.matches(":disabled, [aria-disabled='true']")) return;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    setTheme(next);
    playEffect(next === "light" ? "lightsOn" : "lightsOff");
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (root.dataset.themeSource === "system") setTheme(systemTheme(), false);
  });
  window.addEventListener("storage", (event) => {
    if (event.key !== key && event.key !== null) return;
    const manual = event.newValue === "light" || event.newValue === "dark";
    setTheme(manual ? (event.newValue as Theme) : systemTheme(), false);
    root.dataset.themeSource = manual ? "manual" : "system";
  });
}
