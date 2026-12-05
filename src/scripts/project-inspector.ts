export function initProjectInspectors(): void {
  document
    .querySelectorAll<HTMLButtonElement>("[data-project-open]")
    .forEach((trigger) => {
      const dialog = document.getElementById(trigger.dataset.projectOpen ?? "");
      if (!(dialog instanceof HTMLDialogElement)) return;
      trigger.hidden = false;
      let previousOverflow = "";
      let actualTrigger: HTMLElement | null = null;
      trigger.addEventListener("click", () => {
        actualTrigger = trigger;
        previousOverflow = document.documentElement.style.overflow;
        dialog.showModal();
        document.documentElement.style.overflow = "hidden";
        dialog
          .querySelector<HTMLButtonElement>("[data-project-close]")
          ?.focus();
      });
      dialog
        .querySelector("[data-project-close]")
        ?.addEventListener("click", () => dialog.close());
      dialog.addEventListener("click", (event) => {
        const rect = dialog.getBoundingClientRect();
        if (
          event.target === dialog &&
          (event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom)
        )
          dialog.close();
      });
      dialog.addEventListener("close", () => {
        document.documentElement.style.overflow = previousOverflow;
        actualTrigger?.focus({ preventScroll: true });
      });
    });
}
