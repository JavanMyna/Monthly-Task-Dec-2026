export function initNavigation(): void {
  const menu = document.querySelector<HTMLDetailsElement>("[data-mobile-menu]");
  const desktop = matchMedia("(min-width: 768px)");
  const syncMenu = () => {
    if (menu) menu.open = desktop.matches;
  };
  syncMenu();
  desktop.addEventListener("change", syncMenu);
  document.querySelectorAll<HTMLAnchorElement>("nav a").forEach((link) =>
    link.addEventListener("click", () => {
      if (menu && !desktop.matches) menu.open = false;
    }),
  );
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu?.open && !desktop.matches) {
      menu.open = false;
      menu.querySelector("summary")?.focus();
    }
  });
  const sections = [
    ...document.querySelectorAll<HTMLElement>("main section[id]"),
  ];
  const update = () => {
    const threshold = innerWidth < 1024 ? 180 : 120;
    let current = sections[0];
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      current = sections[sections.length - 1];
    } else {
      for (const section of sections) {
        if (section.getBoundingClientRect().top > threshold) break;
        current = section;
      }
    }
    if (!current) return;
    document
      .querySelectorAll<HTMLAnchorElement>("[data-nav-link]")
      .forEach((link) => {
        if (link.hash === "#" + current.id)
          link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    document.querySelectorAll("[data-current-path]").forEach((el) => {
      el.textContent = "~/" + current.id;
    });
  };
  const observer = new IntersectionObserver(update, {
    threshold: [0, 0.1, 0.5, 1],
    rootMargin: "-48px 0px -40% 0px",
  });
  sections.forEach((section) => observer.observe(section));
  window.addEventListener("scroll", update, { passive: true });
  update();
}
