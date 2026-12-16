// Keep this allowlist in request priority order. Every asset is fetched and decoded once.
const files = {
  vcr: "insertVCR.mp3",
  click: "clickMouse3.mp3",
  lightsOn: "clickSwitchOpen.mp3",
  lightsOff: "clickSwitchClose.mp3",
  dismiss: "bookClose.mp3",
  closeMenu: "clickMouse.wav",
  toggle: "clickMouse2.wav",
  ost: "anhedonia.mp3",
  coffee: "coffeeSip.mp3",
} as const;

type Sound = keyof typeof files;

// Keep the music under the VCR cue's peaks and make the quiet sip audible over it.
const soundGains: Partial<Record<Sound, number>> = { ost: 0.27, vcr: 0.45, coffee: 2.5 };
type Effect = Exclude<Sound, "vcr" | "ost" | "toggle">;
type SoundState = "off" | "loading" | "ready" | "error";
type Playback = { source: AudioBufferSourceNode; gain: GainNode; ended: () => void };

const bootSounds = (Object.keys(files) as Sound[]).filter((sound) => sound !== "ost" && sound !== "coffee");
export const audioAssetCount = bootSounds.length;
const startupTimeoutMs = 15_000;
const musicTimeoutMs = 60_000;
const preferenceKey = "mynarcos-sound";
const buffers = new Map<Sound, AudioBuffer>();
const active = new Map<Sound, Playback>();
let context: AudioContext | undefined;
// The toggle confirmation is the only sound allowed while the main clock is muted.
let toggleContext: AudioContext | undefined;
let toggleVersion = 0;
let preparation: AbortController | undefined;
let state: SoundState = "off";
let playbackVersion = 0;
let entered = false;
let musicLoading = false;
let pendingIntro: "vcr" | "ost" | undefined;

function syncVcrLighting(): void {
  const playing = state === "ready" && context?.state === "running" && active.has("vcr");
  document.documentElement.toggleAttribute("data-vcr-playing", playing);
}

function getContext(): AudioContext {
  if (!context) {
    context = new AudioContext();
    context.addEventListener("statechange", syncVcrLighting);
  }
  return context;
}

function hasSoundPreference(): boolean {
  try {
    return localStorage.getItem(preferenceKey) !== "off";
  } catch {
    return true;
  }
}

function savePreference(enabled: boolean): void {
  try {
    localStorage.setItem(preferenceKey, enabled ? "on" : "off");
  } catch {
    // The controls still work when storage is blocked.
  }
}

async function downloadSound(sound: Sound, signal: AbortSignal): Promise<void> {
  const audio = getContext();
  const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");
  const response = await fetch(base + "sfx/" + files[sound], {
    signal,
    priority: sound === "ost" || sound === "coffee" ? "low" : "auto",
  });
  if (!response.ok) throw new Error("Audio request failed");
  const bytes = await response.arrayBuffer();
  signal.throwIfAborted();
  const buffer = await audio.decodeAudioData(bytes);
  // Decoding cannot be cancelled. Ignore any result produced after the deadline.
  signal.throwIfAborted();
  buffers.set(sound, buffer);
}

async function prepareMusic(): Promise<void> {
  musicLoading = true;
  const attempt = new AbortController();
  const timeout = window.setTimeout(() => {
    musicLoading = false;
    attempt.abort();
    playPendingIntro();
  }, musicTimeoutMs);
  try {
    await downloadSound("ost", attempt.signal);
  } catch {
    // Music is optional. Entry and the short sounds are independent.
  } finally {
    clearTimeout(timeout);
    musicLoading = false;
    playPendingIntro();
  }
}

async function prepare(onProgress?: (ready: number) => void): Promise<boolean> {
  const missing = bootSounds.filter((sound) => !buffers.has(sound));
  if (!missing.length) return true;

  const attempt = new AbortController();
  const { signal } = attempt;
  preparation = attempt;
  const timeout = window.setTimeout(() => attempt.abort(), startupTimeoutMs);
  const cancelled = new Promise<false>((resolve) => {
    signal.addEventListener("abort", () => resolve(false), { once: true });
  });

  try {
    let prepared = audioAssetCount - missing.length;
    const downloads = missing.map(async (sound) => {
      await downloadSound(sound, signal);
      onProgress?.(++prepared);
    });
    return await Promise.race([Promise.all(downloads).then(() => true), cancelled]);
  } catch {
    return false;
  } finally {
    attempt.abort();
    clearTimeout(timeout);
    if (preparation === attempt) preparation = undefined;
  }
}

export async function prepareStartupAudio(onProgress: (ready: number) => void): Promise<boolean> {
  const shortSounds = prepare(onProgress);
  void prepareMusic();
  // The Easter egg is optional, so a failed sip preload cannot delay entry or mute other sounds.
  void downloadSound("coffee", AbortSignal.timeout(startupTimeoutMs)).catch(() => {});
  const ready = await shortSounds;
  state = ready ? (hasSoundPreference() ? "ready" : "off") : "error";
  return ready;
}

function release(sound: Sound, playback: Playback, stop: boolean): void {
  active.delete(sound);
  if (sound === "vcr") syncVcrLighting();
  playback.source.removeEventListener("ended", playback.ended);
  if (stop) {
    try {
      playback.source.stop();
    } catch {
      // The source may already have finished.
    }
  }
  playback.source.disconnect();
  playback.gain.disconnect();
}

function play(sound: Sound, onEnd?: () => void, output = context): boolean {
  const buffer = buffers.get(sound);
  if ((sound !== "toggle" && state !== "ready") || !buffer || output?.state !== "running") return false;

  const previous = active.get(sound);
  if (previous) release(sound, previous, true);
  const source = output.createBufferSource();
  const gain = output.createGain();
  const ended = () => {
    release(sound, playback, false);
    onEnd?.();
  };
  const playback = { source, gain, ended };
  try {
    source.buffer = buffer;
    source.loop = false;
    gain.gain.value = soundGains[sound] ?? 0.35;
    source.connect(gain).connect(output.destination);
    source.addEventListener("ended", ended, { once: true });
    active.set(sound, playback);
    source.start(0);
    if (sound === "vcr") syncVcrLighting();
    return true;
  } catch {
    release(sound, playback, true);
    return false;
  }
}

function playToggleCue(): void {
  const version = ++toggleVersion;
  if (!buffers.has("toggle")) return;
  try {
    const output = toggleContext ??= new AudioContext();
    const playCurrent = () => {
      if (version === toggleVersion) play("toggle", undefined, output);
    };
    if (output.state === "running") playCurrent();
    else void output.resume().then(playCurrent).catch(() => {});
  } catch {
    // Feedback is optional and must never prevent the preference changing.
  }
}

async function unlock(): Promise<void> {
  try {
    const audio = getContext();
    await audio.resume();
  } catch {
    // A denied or unavailable audio output must never block the workspace.
  }
}

function playPendingIntro(): void {
  if (state !== "ready" || context?.state !== "running") return;
  const track = pendingIntro;
  if (track === "ost" && musicLoading) return;
  pendingIntro = undefined;
  if (track === "vcr") {
    const continueIntro = () => {
      pendingIntro = "ost";
      playPendingIntro();
    };
    if (!play("vcr", continueIntro)) continueIntro();
  } else if (track === "ost") {
    play("ost");
  }
}

export function startAudioSession(): void {
  if (entered) return;
  entered = true;
  if (state !== "ready") return;

  pendingIntro = "vcr";
  void unlock().then(playPendingIntro);
}

export function playEffect(sound: Effect): number | undefined {
  if (!entered || state !== "ready") return;
  if (context?.state !== "running") {
    // Recover from browser/device audio suspension on a new gesture without queuing clicks.
    void unlock().then(playPendingIntro);
    return;
  }
  if (play(sound)) return buffers.get(sound)?.duration;
}

export function stopEffect(sound: Effect): void {
  const playback = active.get(sound);
  if (playback) release(sound, playback, true);
}

export function initSoundControls(): void {
  const toggle = document.querySelector<HTMLButtonElement>("[data-sound-toggle]");
  const label = toggle?.querySelector("[data-sound-label]");
  const status = document.querySelector("[data-sound-status]");
  if (!toggle || !label || !status) return;

  const render = () => {
    syncVcrLighting();
    toggle.dataset.soundState = state;
    toggle.setAttribute("aria-pressed", String(state === "ready"));
    label.textContent = state === "ready" ? "Sound On" : state === "loading" ? "Loading…" : "Sound Off";
    status.textContent = state === "error" ? "Audio unavailable. Turn on sound to retry." : state === "loading" ? "Preparing audio. Activate sound again to cancel." : "";
  };

  render();
  toggle.hidden = false;
  toggle.addEventListener("click", async () => {
    playToggleCue();
    if (state === "ready" || state === "loading") {
      state = "off";
      playbackVersion++;
      preparation?.abort();
      for (const [sound, playback] of active) {
        if (sound !== "vcr" && sound !== "ost" && sound !== "toggle") release(sound, playback, true);
      }
      // Suspend the audio clock to preserve the intro's exact playback position.
      if (context) void context.suspend().catch(() => {});
      savePreference(false);
      render();
      return;
    }

    savePreference(true);
    const version = playbackVersion;
    void unlock().then(playPendingIntro);
    if (bootSounds.every((sound) => buffers.has(sound))) {
      state = "ready";
      render();
      return;
    }

    state = "loading";
    render();
    const ready = await prepare();
    if (version !== playbackVersion) return;
    state = ready ? "ready" : "error";
    playPendingIntro();
    render();
  });

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest("button, a[href], summary");
    if (!control || control.matches(
      "[data-intro-start], [data-sound-toggle], [data-theme-toggle], [data-project-open], [data-project-close], [data-coffee-close], :disabled, [aria-disabled='true']",
    )) return;
    // A summary's default action changes the open state after this click.
    const closesMobileMenu = control.matches("[data-mobile-menu][open] > summary")
      && !matchMedia("(min-width: 768px)").matches;
    playEffect(closesMobileMenu ? "closeMenu" : "click");
  });
}
