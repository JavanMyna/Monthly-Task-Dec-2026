import { audioAssetCount, initSoundControls, prepareStartupAudio, startAudioSession } from "./audio";

export async function initIntro(): Promise<void> {
  const dialog = document.querySelector<HTMLDialogElement>("[data-intro]");
  const progress = dialog?.querySelector<HTMLProgressElement>("[data-intro-progress]");
  const status = dialog?.querySelector<HTMLElement>("[data-intro-status]");
  const pixels = dialog?.querySelector<HTMLElement>("[data-intro-animation]");
  const start = dialog?.querySelector<HTMLButtonElement>("[data-intro-start]");
  if (!dialog || !progress || !status || !pixels || !start || dialog.open) return;

  dialog.showModal();
  dialog.addEventListener("cancel", (event) => event.preventDefault());
  const root = document.documentElement;
  const previousOverflow = root.style.overflow;
  root.style.overflow = "hidden";

  const ready = await prepareStartupAudio((count) => {
    progress.value = count;
    status.textContent = `Loading audio… ${count}/${audioAssetCount}`;
  });
  pixels.hidden = true;
  progress.hidden = ready;
  status.textContent = ready ? "" : "Audio unavailable · continuing silently";
  initSoundControls();
  start.hidden = false;

  start.addEventListener("click", () => {
    start.disabled = true;
    startAudioSession();

    const enter = () => {
      dialog.close();
      root.style.overflow = previousOverflow;
      document.getElementById("main-content")?.focus({ preventScroll: true });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      enter();
    } else {
      const fade = dialog.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 180,
        easing: "ease-out",
        fill: "forwards",
      });
      void fade.finished.then(enter, enter);
    }
  }, { once: true });
}
