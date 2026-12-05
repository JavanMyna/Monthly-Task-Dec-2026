(() => {
  let stored;
  try {
    stored = localStorage.getItem("mynarcos-theme");
  } catch {}
  const manual = stored === "light" || stored === "dark";
  const theme = manual
    ? stored
    : matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.themeSource = manual ? "manual" : "system";
  root.style.colorScheme = theme;
})();
