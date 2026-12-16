import { readFile } from 'node:fs/promises';
import { createServer, get } from 'node:http';
import { expect, test, type Page, type Route } from '@playwright/test';

const assets = [
  'insertVCR.mp3', 'anhedonia.mp3', 'clickMouse3.mp3',
  'clickSwitchOpen.mp3', 'clickSwitchClose.mp3', 'bookClose.mp3', 'clickMouse.wav', 'clickMouse2.wav', 'coffeeSip.mp3',
];
const [vcr, ost, click, lightsOn, lightsOff, dismiss, closeMenu, toggleCue] = assets;
const startupAssets = assets.length - 2; // Music and coffee preload independently.
const boot = (page: Page) => page.locator('[data-intro]');
const progress = (page: Page) => page.getByRole('progressbar', { name: 'Audio assets prepared' });
const start = (page: Page) => page.getByRole('button', { name: 'Start', exact: true });
const sound = (page: Page) => page.getByRole('button', { name: 'Sound', exact: true });
const theme = (page: Page) => page.locator('header [data-theme-toggle]');

function captureRequests(page: Page): string[] {
  const requests: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (/\.(mp3|wav)$/i.test(path)) requests.push(path.split('/').at(-1)!);
  });
  return requests;
}

type PlaybackLog = { name: string; offset: number; loop: boolean };

interface AudioProbe {
  decoded: string[];
  starts: PlaybackLog[];
  stopped: string[];
  naturallyEnded: string[];
  resumed: number;
  suspended: number;
  clock?: () => { time: number; state: AudioContextState };
  end: (name: string) => void;
  rejectDecode: string;
}

declare global {
  interface Window {
    audioProbe: AudioProbe;
  }
}

async function probeAudio(page: Page, options: { native?: boolean; blocked?: boolean } = {}) {
  await page.addInitScript(({ native, blocked }) => {
    const names = new WeakMap<ArrayBuffer, string>();
    const buffers = new WeakMap<object, string>();
    const live = new Map<string, EventTarget>();
    const probe: AudioProbe = {
      decoded: [], starts: [], stopped: [], naturallyEnded: [], resumed: 0, suspended: 0,
      rejectDecode: '',
      end: (name) => live.get(name)?.dispatchEvent(new Event('ended')),
    };
    window.audioProbe = probe;

    const originalFetch = window.fetch;
    window.fetch = async (input, init) => {
      const response = await originalFetch(input, init);
      const read = response.arrayBuffer.bind(response);
      response.arrayBuffer = async () => {
        const data = await read();
        names.set(data, new URL(response.url).pathname.split('/').at(-1)!);
        return data;
      };
      return response;
    };

    const nameOf = (buffer: object) => buffers.get(buffer) ?? 'unknown';
    const onStart = (source: EventTarget, buffer: object, offset: number, loop: boolean) => {
      const name = nameOf(buffer);
      probe.starts.push({ name, offset, loop });
      live.set(name, source);
      source.addEventListener('ended', () => probe.naturallyEnded.push(name), { once: true });
    };

    if (native) {
      const decode = BaseAudioContext.prototype.decodeAudioData;
      BaseAudioContext.prototype.decodeAudioData = async function (data) {
        const name = names.get(data) ?? 'unknown';
        const buffer = await decode.call(this, data);
        probe.decoded.push(name);
        buffers.set(buffer, name);
        return buffer;
      };
      const startSource = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (when, offset, duration) {
        if (nameOf(this.buffer!) !== 'clickMouse2.wav') probe.clock = () => ({ time: this.context.currentTime, state: this.context.state });
        onStart(this, this.buffer!, offset ?? 0, this.loop);
        startSource.apply(this, duration === undefined ? [when, offset] : [when, offset, duration]);
      };
      return;
    }

    class MockSource extends EventTarget {
      buffer = {};
      loop = false;
      connect<T>(target: T) { return target; }
      disconnect() {}
      start(_when: number, offset = 0) { onStart(this, this.buffer, offset, this.loop); }
      stop() {
        probe.stopped.push(nameOf(this.buffer));
        queueMicrotask(() => this.dispatchEvent(new Event('ended')));
      }
    }

    let contextCount = 0;
    class MockContext extends EventTarget {
      private primary = contextCount++ === 0;
      state = 'suspended';
      destination = {};
      async resume() {
        if (this.primary) probe.resumed++;
        if (blocked) throw new DOMException('Playback blocked', 'NotAllowedError');
        this.state = 'running';
        this.dispatchEvent(new Event('statechange'));
      }
      async suspend() {
        probe.suspended++;
        this.state = 'suspended';
        this.dispatchEvent(new Event('statechange'));
      }
      async decodeAudioData(data: ArrayBuffer) {
        const name = names.get(data) ?? 'unknown';
        if (probe.rejectDecode === name) {
          probe.rejectDecode = '';
          throw new DOMException('Bad audio', 'EncodingError');
        }
        const buffer = {};
        buffers.set(buffer, name);
        probe.decoded.push(name);
        return buffer;
      }
      createBufferSource() { return new MockSource(); }
      createGain() { return { gain: { value: 1 }, connect() {}, disconnect() {} }; }
    }
    window.AudioContext = MockContext as unknown as typeof AudioContext;
  }, options);
}

function playLog(page: Page) {
  return page.evaluate(() => window.audioProbe.starts.map(({ name }) => name));
}

async function enter(page: Page) {
  await start(page).click();
  await expect(boot(page)).toBeHidden();
}

const shortAudio = (route: Route) => route.fulfill({
  path: 'public/sfx/clickMouse3.mp3',
  contentType: 'audio/mpeg',
});

test('automatic load reports prepared assets and awaits one keyboard Start before one intro sequence', async ({ page }) => {
  await probeAudio(page);
  const requests = captureRequests(page);
  let releaseClick!: () => void;
  const pendingClick = new Promise<void>((resolve) => { releaseClick = resolve; });
  await page.route('**/sfx/*', async (route) => {
    if (route.request().url().endsWith(click)) await pendingClick;
    await shortAudio(route);
  });

  await page.goto('/');
  await expect(boot(page)).toBeVisible();
  await expect(boot(page).getByText('mynarcOS')).toBeVisible();
  await expect.poll(() => [...requests].sort()).toEqual([...assets].sort());
  await expect(progress(page)).toHaveJSProperty('value', startupAssets - 1);
  await expect(boot(page).getByRole('status')).toHaveText(`Loading audio… ${startupAssets - 1}/${startupAssets}`);
  await expect(page.locator('[data-intro-animation] span').first()).toHaveCSS('animation-name', /boot-pixel/);
  await expect(start(page)).toBeHidden();
  await expect(boot(page).getByRole('button')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(boot(page)).toBeVisible();
  await expect(page.locator('html[data-vcr-playing]')).toHaveCount(0);
  expect(await playLog(page)).toEqual([]);
  expect(await page.evaluate(() => window.audioProbe.resumed)).toBe(0);

  releaseClick();
  await expect(start(page)).toBeVisible();
  await expect(page.locator('[data-intro-progress]')).toHaveJSProperty('value', startupAssets);
  await expect(page.locator('[data-intro-animation]')).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(start(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(boot(page)).toBeHidden();
  await expect(page.locator('#main-content')).toBeFocused();
  await expect.poll(() => playLog(page)).toEqual([vcr]);
  await expect(page.locator('html[data-vcr-playing]')).toHaveCount(1);
  const overlay = await page.evaluate(() => {
    const style = getComputedStyle(document.body, '::after');
    return { background: style.backgroundColor, pointerEvents: style.pointerEvents };
  });
  expect(overlay).toEqual({ background: 'rgba(0, 0, 0, 0.5)', pointerEvents: 'none' });
  await page.evaluate((name) => window.audioProbe.end(name), vcr);
  await expect(page.locator('html[data-vcr-playing]')).toHaveCount(0);
  await expect.poll(() => playLog(page)).toEqual([vcr, ost]);
  await page.evaluate((name) => window.audioProbe.end(name), ost);
  await theme(page).click();
  expect(await playLog(page)).toEqual([vcr, ost, lightsOff]);
  expect(await page.evaluate(() => window.audioProbe.starts.every((item) => !item.loop && item.offset === 0))).toBe(true);
  expect([...requests].sort()).toEqual([...assets].sort());
});

test('the OST can still be loading after 20 seconds without blocking entry or effects', async ({ page }) => {
  await probeAudio(page);
  await page.clock.install();
  const requests = captureRequests(page);
  let releaseMusic!: () => void;
  const heldMusic = new Promise<void>((resolve) => { releaseMusic = resolve; });
  await page.route('**/sfx/*', async (route) => {
    if (route.request().url().endsWith(ost)) await heldMusic;
    await shortAudio(route);
  });

  await page.goto('/');
  await expect(start(page)).toBeVisible();
  await expect(boot(page).getByRole('status')).toBeEmpty();
  await expect(page.locator('[data-intro-progress]')).toHaveJSProperty('value', startupAssets);
  await expect.poll(() => [...requests].sort()).toEqual([...assets].sort());
  expect(await playLog(page)).toEqual([]);
  await enter(page);
  await expect.poll(() => playLog(page)).toEqual([vcr]);
  await page.evaluate((name) => window.audioProbe.end(name), vcr);
  await page.clock.fastForward(20_000);
  await theme(page).click();
  expect(await playLog(page)).toEqual([vcr, lightsOff]);

  releaseMusic();
  await expect.poll(() => playLog(page)).toEqual([vcr, lightsOff, ost]);
  expect(requests).toHaveLength(assets.length);
});

for (const musicFailure of ['HTTP', 'deadline'] as const) {
  test(`an OST ${musicFailure} failure leaves interaction sounds available`, async ({ page }) => {
    await probeAudio(page);
    await page.clock.install();
    let releaseMusic!: () => void;
    const heldMusic = new Promise<void>((resolve) => { releaseMusic = resolve; });
    const requests = captureRequests(page);
    const musicFailures: string[] = [];
    page.on('requestfailed', (request) => {
      if (request.url().endsWith(ost)) musicFailures.push(request.failure()?.errorText ?? '');
    });
    await page.route('**/sfx/*', async (route) => {
      if (!route.request().url().endsWith(ost)) return shortAudio(route);
      if (musicFailure === 'HTTP') return route.fulfill({ status: 503 });
      await heldMusic;
      await shortAudio(route).catch(() => {});
    });

    await page.goto('/');
    await expect(start(page)).toBeVisible();
    await expect(boot(page).getByRole('status')).toBeEmpty();
    await enter(page);
    await expect.poll(() => playLog(page)).toEqual([vcr]);
    await page.evaluate((name) => window.audioProbe.end(name), vcr);
    if (musicFailure === 'deadline') {
      await page.clock.fastForward(60_001);
      await expect.poll(() => musicFailures).toEqual(['net::ERR_ABORTED']);
    }
    releaseMusic();
    await expect(sound(page)).toHaveAttribute('title', 'Turn sound off');
    await theme(page).click();
    await sound(page).click();
    await sound(page).click();
    await page.locator('.brand').click();
    expect(await playLog(page)).toEqual([vcr, lightsOff, toggleCue, toggleCue, click]);
    expect(requests).toHaveLength(assets.length);
  });
}

test('routes theme, lamp, inspector and generic actions once, and keeps automatic changes silent', async ({ page }) => {
  await probeAudio(page);
  await page.route('**/sfx/*', shortAudio);
  await page.goto('/');
  await enter(page);
  await expect.poll(() => playLog(page)).toEqual([vcr]);
  await page.evaluate((name) => window.audioProbe.end(name), vcr);
  await theme(page).locator('svg:visible').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const lamp = page.locator('.workbench [data-theme-toggle]');
  await lamp.press('Space');
  await expect(theme(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(lamp).toHaveAttribute('aria-pressed', 'false');
  await page.evaluate(() => window.dispatchEvent(new StorageEvent('storage', { key: 'mynarcos-theme', newValue: 'dark' })));
  await expect(theme(page)).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => window.dispatchEvent(new StorageEvent('storage', { key: 'mynarcos-theme' })));
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(theme(page)).toHaveAttribute('aria-pressed', 'true');

  const open = page.locator('[data-project-open]').first();
  const close = page.locator('dialog[open] [data-project-close]');
  for (const method of ['button', 'Escape', 'backdrop']) {
    await open.click();
    await expect(close).toBeFocused();
    if (method === 'button') await close.click();
    else if (method === 'Escape') await page.keyboard.press('Escape');
    else await page.mouse.click(3, 3);
    await expect(close).toBeHidden();
    await expect(open).toBeFocused();
    await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  }
  await page.locator('#hero-heading').click();
  await page.locator('.brand').click();
  expect(await playLog(page)).toEqual([vcr, ost, lightsOff, lightsOn, click, dismiss, click, dismiss, click, dismiss, click]);
});

test('mute pauses intro playback, restores SFX without requests, and persists on reload', async ({ page }) => {
  await probeAudio(page);
  const requests = captureRequests(page);
  await page.route('**/sfx/*', shortAudio);
  await page.goto('/');
  await enter(page);
  await expect.poll(() => playLog(page)).toEqual([vcr]);
  await expect(page.locator('html[data-vcr-playing]')).toHaveCount(1);
  await sound(page).press('Space');
  await expect(page.locator('html[data-vcr-playing]')).toHaveCount(0);
  await expect(sound(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(sound(page)).toHaveAttribute('title', 'Turn sound on');
  await expect.poll(() => page.evaluate(() => window.audioProbe.suspended)).toBe(1);
  expect(await page.evaluate(() => window.audioProbe.stopped)).toEqual([]);
  await theme(page).click();
  expect(await playLog(page)).toEqual([vcr, toggleCue]);
  await sound(page).click();
  await expect(sound(page)).toHaveAttribute('title', 'Turn sound off');
  await expect(page.locator('html[data-vcr-playing]')).toHaveCount(1);
  await theme(page).click();
  expect(await playLog(page)).toEqual([vcr, toggleCue, toggleCue, lightsOn]);
  await page.evaluate((name) => window.audioProbe.end(name), vcr);
  await expect.poll(() => playLog(page)).toEqual([vcr, toggleCue, toggleCue, lightsOn, ost]);
  await sound(page).click();
  await sound(page).click();
  await expect.poll(() => page.evaluate(() => window.audioProbe.resumed)).toBe(3);
  expect(await playLog(page)).toEqual([vcr, toggleCue, toggleCue, lightsOn, ost, toggleCue, toggleCue]);
  expect(await page.evaluate(() => window.audioProbe.stopped)).not.toContain(ost);
  expect(requests).toHaveLength(assets.length);
  await sound(page).click();

  await page.reload();
  await enter(page);
  await expect(sound(page)).toHaveAttribute('aria-pressed', 'false');
  expect(await playLog(page)).toEqual([]);
  await expect(page.locator('html[data-vcr-playing]')).toHaveCount(0);
  expect(requests).toHaveLength(assets.length * 2);
  await sound(page).click();
  await page.locator('.brand').click();
  expect(await playLog(page)).toEqual([toggleCue, click]);
  expect(requests).toHaveLength(assets.length * 2);
});

for (const failure of ['HTTP', 'decode', 'deadline'] as const) {
  test(`${failure} failure allows silent Start and retries missing files only`, async ({ page }) => {
    await probeAudio(page);
    if (failure === 'decode') await page.addInitScript((name) => { window.audioProbe.rejectDecode = name; }, closeMenu);
    await page.clock.install();
    const requests = captureRequests(page);
    let shortSoundAttempts = 0;
    let releaseFailure!: () => void;
    const held = new Promise<void>((resolve) => { releaseFailure = resolve; });

    await page.route('**/sfx/*', async (route) => {
      if (!route.request().url().endsWith(closeMenu)) return shortAudio(route);
      if (++shortSoundAttempts !== 1) return shortAudio(route);
      await held;
      if (failure === 'HTTP') return route.fulfill({ status: 503 });
      await shortAudio(route).catch(() => {}); // The timeout may already have aborted this request.
    });

    await page.goto('/');
    await expect(progress(page)).toHaveJSProperty('value', startupAssets - 1);
    if (failure === 'deadline') {
      await page.clock.fastForward(15_001);
      await expect(start(page)).toBeVisible();
    }
    releaseFailure();
    await expect(boot(page).getByRole('status')).toHaveText('Audio unavailable · continuing silently');
    await expect(progress(page)).toHaveJSProperty('value', startupAssets - 1);
    await expect(page.locator('[data-intro-animation]')).toBeHidden();
    await enter(page);
    expect(await playLog(page)).toEqual([]);
    expect(await page.evaluate(() => localStorage.getItem('mynarcos-sound'))).toBeNull();
    await sound(page).click();
    await expect(sound(page)).toHaveAttribute('aria-pressed', 'true');
    expect(await playLog(page)).toEqual([toggleCue]);
    await theme(page).click();
    expect(await playLog(page)).toEqual([toggleCue, lightsOff]);
    expect(requests.filter((name) => name === closeMenu)).toHaveLength(2);
    expect(requests.filter((name) => name !== closeMenu).sort()).toEqual(assets.filter((name) => name !== closeMenu).sort());
  });
}

test('cancel an enabling download and retry without late playback or stale enable', async ({ page }) => {
  await probeAudio(page);
  let releaseFailure!: () => void;
  const firstFailure = new Promise<void>((resolve) => { releaseFailure = resolve; });
  let releaseRetry!: () => void;
  const held = new Promise<void>((resolve) => { releaseRetry = resolve; });
  let replies = 0;
  await page.route('**/sfx/*', async (route) => {
    if (!route.request().url().endsWith(closeMenu)) return shortAudio(route);
    replies++;
    if (replies === 1) {
      await firstFailure;
      return route.fulfill({ status: 404 });
    }
    if (replies === 2) await held;
    await shortAudio(route).catch(() => {});
  });
  await page.goto('/');
  await expect(progress(page)).toHaveJSProperty('value', startupAssets - 1);
  releaseFailure();
  await enter(page);
  await sound(page).click();
  await expect(sound(page)).toHaveAttribute('data-sound-state', 'loading');
  await expect.poll(() => replies).toBe(2);
  await page.locator('.brand').click();
  await sound(page).click();
  await expect(sound(page)).toHaveAttribute('data-sound-state', 'off');
  await sound(page).click();
  await expect(sound(page)).toHaveAttribute('aria-pressed', 'true');
  releaseRetry();
  expect(await playLog(page)).toEqual([toggleCue, toggleCue, toggleCue]);
  await theme(page).click();
  expect(await playLog(page)).toEqual([toggleCue, toggleCue, toggleCue, lightsOff]);
  expect(replies).toBe(3);
});

test('autoplay rejection still allows entry', async ({ page }) => {
  await probeAudio(page, { blocked: true });
  const errors: Error[] = [];
  page.on('pageerror', (error) => errors.push(error));
  await page.route('**/sfx/*', shortAudio);
  await page.goto('/');
  await enter(page);
  await expect.poll(() => page.evaluate(() => window.audioProbe.resumed)).toBe(1);
  expect(await playLog(page)).toEqual([]);
  await expect(page.locator('html[data-vcr-playing]')).toHaveCount(0);
  expect(errors).toEqual([]);
  await expect(page.locator('#main-content')).toBeFocused();
});

test('native Web Audio pauses and resumes the OST in place offline', async ({ page, context }) => {
  await probeAudio(page, { native: true });
  const requests = captureRequests(page);
  await page.goto('/');
  await expect(start(page)).toBeVisible();
  expect([...requests].sort()).toEqual([...assets].sort());
  await expect.poll(() => page.evaluate(() => [...window.audioProbe.decoded].sort())).toEqual([...assets].sort());
  expect(await playLog(page)).toEqual([]);

  await context.setOffline(true);
  await enter(page);
  await expect.poll(() => playLog(page)).toEqual([vcr]);
  await expect(page.locator('html[data-vcr-playing]')).toHaveCount(1);
  await theme(page).click();
  await expect.poll(() => playLog(page)).toEqual([vcr, lightsOff]);
  await expect.poll(() => playLog(page), { timeout: 12_000 }).toEqual([vcr, lightsOff, ost]);
  await expect(page.locator('html[data-vcr-playing]')).toHaveCount(0);
  expect(await page.evaluate((name) => window.audioProbe.naturallyEnded.includes(name), vcr)).toBe(true);
  await page.locator('.brand').click();
  await expect.poll(() => playLog(page)).toEqual([vcr, lightsOff, ost, click]);
  await sound(page).click();
  const clock = () => page.evaluate(() => window.audioProbe.clock!());
  await expect.poll(async () => (await clock()).state).toBe('suspended');
  const pausedAt = (await clock()).time;
  await page.waitForTimeout(300);
  expect((await clock()).time).toBe(pausedAt);
  await sound(page).click();
  await expect.poll(async () => (await clock()).time).toBeGreaterThan(pausedAt);
  await expect.poll(() => playLog(page)).toEqual([vcr, lightsOff, ost, click, toggleCue, toggleCue]);
  expect(await page.evaluate((name) => window.audioProbe.naturallyEnded.includes(name), ost)).toBe(false);
  expect(requests).toHaveLength(assets.length);
  expect(await page.evaluate(() => window.audioProbe.decoded)).toHaveLength(assets.length);
});

test('a full reload prepares audio again using normal HTTP caching', async ({ page, baseURL }) => {
  await probeAudio(page);
  const transfers: string[] = [];
  const fixture = await readFile('public/sfx/clickMouse3.mp3');
  // Serve cacheable audio through an ordinary HTTP response. Playwright routes
  // disable the browser cache, and Astro preview always requires revalidation.
  const server = createServer((request, response) => {
    if (request.url?.startsWith('/sfx/')) {
      transfers.push(request.url);
      response.writeHead(200, {
        'content-type': 'audio/mpeg',
        'content-length': fixture.length,
        'cache-control': 'public, max-age=600',
      }).end(fixture);
      return;
    }
    get(new URL(request.url ?? '/', baseURL), (upstream) => {
      response.writeHead(upstream.statusCode ?? 502, upstream.headers);
      upstream.pipe(response);
    }).on('error', () => response.writeHead(502).end());
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Cache fixture has no port');
  try {
    await page.goto(`http://127.0.0.1:${address.port}/`);
    await enter(page);
    expect(transfers.sort()).toEqual(assets.map((name) => '/sfx/' + name).sort());
    await page.reload();
    await expect(start(page)).toBeVisible();
    await expect.poll(() => page.evaluate(() => [...window.audioProbe.decoded].sort())).toEqual([...assets].sort());
    expect(transfers).toHaveLength(assets.length);
    expect(await playLog(page)).toEqual([]);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});

test.describe('touch and reduced motion', () => {
  test.use({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  test('pixel loader is static, Start works by touch and both toggles fit', async ({ page }) => {
    await probeAudio(page);
    let releaseClick!: () => void;
    const pending = new Promise<void>((resolve) => { releaseClick = resolve; });
    await page.route('**/sfx/*', async (route) => {
      if (route.request().url().endsWith(click)) await pending;
      await shortAudio(route);
    });
    await page.goto('/');
    await expect(progress(page)).toHaveJSProperty('value', startupAssets - 1);
    await expect(page.locator('[data-intro-animation] span').first()).toHaveCSS('animation-name', 'none');
    releaseClick();
    await start(page).tap();
    await expect(boot(page)).toBeHidden();
    await expect.poll(() => playLog(page)).toEqual([vcr]);
    const themeBox = (await theme(page).boundingBox())!;
    const soundBox = (await sound(page).boundingBox())!;
    expect(themeBox.x + themeBox.width).toBeLessThanOrEqual(soundBox.x);
    expect(soundBox.x + soundBox.width).toBeLessThanOrEqual(320);
    expect(soundBox.height).toBeGreaterThanOrEqual(44);
    await page.locator('summary').tap();
    expect(await playLog(page)).toEqual([vcr, click]);
    await page.locator('[data-mobile-menu] summary').tap();
    await expect(page.locator('[data-mobile-menu]')).not.toHaveAttribute('open', '');
    expect(await playLog(page)).toEqual([vcr, click, closeMenu]);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: soundBox.x + soundBox.width / 2, y: soundBox.y + soundBox.height / 2 }],
    });
    await expect(sound(page)).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(theme(page)).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await expect(sound(page)).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(sound(page)).toHaveAttribute('aria-pressed', 'true');
    await sound(page).tap();
    await expect.poll(() => playLog(page)).toEqual([vcr, click, closeMenu, toggleCue]);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('leaves the portfolio accessible without requesting audio', async ({ page }) => {
    const requests = captureRequests(page);
    await page.goto('/');
    await expect(boot(page)).toBeHidden();
    await expect(sound(page)).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(requests).toEqual([]);
  });
});
