import { playEffect } from "./audio";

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
        if (dialog.open || actualTrigger || trigger.matches(":disabled, [aria-disabled='true']")) return;
        dialog.showModal();
        actualTrigger = trigger;
        previousOverflow = document.documentElement.style.overflow;
        playEffect("click");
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
        if (!actualTrigger) return;
        actualTrigger.focus({ preventScroll: true });
        actualTrigger = null;
        playEffect("dismiss");
      });
    });
}
