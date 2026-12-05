export function initClock(): void {
  const format = new Intl.DateTimeFormat("en-MY", {
    timeZone: "Asia/Kuala_Lumpur",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const tick = () => {
    document
      .querySelectorAll<HTMLTimeElement>("[data-clock]")
      .forEach((clock) => {
        const now = new Date();
        clock.dateTime = now.toISOString();
        clock.textContent = format.format(now);
      });
  };
  tick();
  window.setInterval(tick, 60000);
}
