import { playEffect, stopEffect } from "./audio";

const revealMs = 300;
const liftMs = 480;
const silentSipMs = 700;
const lowerMs = 460;
const rewardMs = 1250;
const fadeMs = 240;
const boostMs = 10_000;

export function initCoffeeCutscene(): void {
  const trigger = document.querySelector<HTMLButtonElement>("[data-coffee-open]");
  const dialog = document.querySelector<HTMLDialogElement>("[data-coffee-cutscene]");
  const closeButton = dialog?.querySelector<HTMLButtonElement>("[data-coffee-close]");
  const reward = dialog?.querySelector<HTMLElement>("[data-coffee-reward]");
  const boost = document.querySelector<HTMLElement>("[data-coffee-boost]");
  if (!trigger || !dialog || !closeButton || !reward || !boost) return;

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let phaseTimer: number | undefined;
  let boostTimer: number | undefined;
  let previousOverflow = "";
  let earned = false;

  dialog.style.setProperty("--coffee-lift", `${liftMs}ms`);
  dialog.style.setProperty("--coffee-lower", `${lowerMs}ms`);
  dialog.style.setProperty("--coffee-fade", `${fadeMs}ms`);

  function startBoost(indicator: HTMLElement): void {
    clearTimeout(boostTimer);
    indicator.textContent = "Coffee Boost";
    boostTimer = window.setTimeout(() => {
      indicator.textContent = "";
    }, boostMs);
  }

  const reset = () => {
    clearTimeout(phaseTimer);
    stopEffect("coffee");
    delete dialog.dataset.phase;
    reward.hidden = true;
    document.documentElement.style.overflow = previousOverflow;
    trigger.focus({ preventScroll: true });
    if (earned) startBoost(boost);
    earned = false;
  };

  const close = () => {
    if (!dialog.open) return;
    dialog.close();
    reset();
  };

  const after = (ms: number, advance: () => void) => {
    phaseTimer = window.setTimeout(() => {
      if (dialog.open) advance();
    }, ms);
  };

  const showReward = () => {
    earned = true;
    dialog.dataset.phase = "boost";
    reward.hidden = false;
    after(rewardMs, () => {
      if (motion.matches) {
        close();
        return;
      }
      dialog.dataset.phase = "closing";
      after(fadeMs, close);
    });
  };

  const sip = () => {
    dialog.dataset.phase = "sip";
    const duration = playEffect("coffee");
    after(duration ? duration * 1000 : silentSipMs, () => {
      stopEffect("coffee");
      dialog.dataset.phase = "lower";
      after(lowerMs, showReward);
    });
  };

  trigger.addEventListener("click", () => {
    if (document.querySelector("dialog[open]")) return;
    dialog.dataset.phase = "reveal";
    previousOverflow = document.documentElement.style.overflow;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    closeButton.focus();
    after(revealMs, () => {
      dialog.dataset.phase = "lift";
      after(liftMs, sip);
    });
  });

  closeButton.addEventListener("click", close);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener("close", () => {
    if (!dialog.open && dialog.dataset.phase) reset();
  });
  trigger.hidden = false;
}
