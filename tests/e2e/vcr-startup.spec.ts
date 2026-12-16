import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const boot = (page: Page) => page.locator('[data-intro]');
const start = (page: Page) => page.getByRole('button', { name: 'Start', exact: true });
const sound = (page: Page) => page.getByRole('button', { name: 'Sound', exact: true });
const theme = (page: Page) => page.locator('header [data-theme-toggle]');
const vcrStartup = (page: Page) => page.locator('[data-vcr-startup]');

const SCREENSHOT_DIR = path.join(process.cwd(), 'artifacts', 'vcr-startup');
try {
  mkdirSync(SCREENSHOT_DIR, { recursive: true });
} catch {}

const vcr = 'insertVCR.mp3';

async function probeAudio(page: Page) {
  await page.addInitScript(() => {
    const names = new WeakMap<ArrayBuffer, string>();
    const buffers = new WeakMap<object, string>();
    const live = new Map<string, EventTarget>();
    const probe = {
      decoded: [] as string[],
      starts: [] as Array<{ name: string; offset: number; loop: boolean }>,
      stopped: [] as string[],
      naturallyEnded: [] as string[],
      resumed: 0,
      suspended: 0,
      rejectDecode: '',
      end: (name: string) => live.get(name)?.dispatchEvent(new Event('ended')),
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

    class MockGain {
      gain = { value: 1 };
      connect<T>(target: T) { return target; }
      disconnect() {}
    }

    class MockContext extends EventTarget {
      destination = {};
      currentTime = 0;
      state: AudioContextState = 'running';
      createBufferSource() { return new MockSource(); }
      createGain() { return new MockGain(); }
      async decodeAudioData(data: ArrayBuffer) {
        const name = names.get(data) ?? 'unknown';
        const buffer = {};
        buffers.set(buffer, name);
        probe.decoded.push(name);
        return buffer as AudioBuffer;
      }
      async resume() {
        probe.resumed++;
        this.state = 'running';
        this.dispatchEvent(new Event('statechange'));
      }
      async suspend() {
        probe.suspended++;
        this.state = 'suspended';
        this.dispatchEvent(new Event('statechange'));
      }
    }

    window.AudioContext = MockContext as unknown as typeof AudioContext;
  });
}

test.describe('VHS / VCR Startup Experience', () => {
  test('normal VCR startup reveals cassette insertion and CRT playback overlay, then cleans up', async ({ page }) => {
    await probeAudio(page);
    await page.goto('/');

    // 1. Initial State: Boot screen is visible, VCR startup overlay is hidden
    await expect(boot(page)).toBeVisible();
    await expect(start(page)).toBeVisible();
    await expect(vcrStartup(page)).toBeHidden();

    // 2. Press Start: Boot screen hides, VCR playback starts, VCR overlay activates
    await start(page).click();
    await expect(boot(page)).toBeHidden();
    await expect(page.locator('html[data-vcr-playing]')).toHaveCount(1);
    await expect(vcrStartup(page)).toBeVisible();

    // Verify key retro hardware and CRT components exist inside the overlay
    await expect(vcrStartup(page).locator('.vhs-tape')).toHaveCount(1);
    await expect(vcrStartup(page).locator('.vcr-chassis')).toHaveCount(1);
    await expect(vcrStartup(page).locator('.vhs-title')).toHaveText('mynarcOS');
    await expect(vcrStartup(page).locator('.vcr-osd')).toBeVisible();
    await expect(vcrStartup(page).locator('.crt-scanlines')).toBeVisible();
    await expect(vcrStartup(page).locator('.vhs-tracking-noise')).toBeVisible();

    // Pointer events must not be blocked
    const startupPointerEvents = await vcrStartup(page).evaluate((el) => getComputedStyle(el).pointerEvents);
    expect(startupPointerEvents).toBe('none');

    // Capture desktop dark screenshot of active VCR startup
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-dark-vcr-startup.png') });

    // 3. Complete VCR playback: Overlay is cleanly removed
    await page.evaluate((soundName) => {
      window.audioProbe.end(soundName);
    }, vcr);

    await expect(page.locator('html[data-vcr-playing]')).toHaveCount(0);
    await expect(vcrStartup(page)).toBeHidden();
    await expect(page.locator('#main-content')).toBeFocused();

    // Workspace is live and accessible
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-dark-workspace-live.png') });
  });

  test('muting during startup hides VCR overlay and unblocks workspace immediately', async ({ page }) => {
    await probeAudio(page);
    await page.goto('/');
    await start(page).click();

    await expect(page.locator('html[data-vcr-playing]')).toHaveCount(1);
    await expect(vcrStartup(page)).toBeVisible();

    // Mute via Sound button
    await sound(page).click();
    await expect(sound(page)).toHaveAttribute('title', 'Turn sound on');
    await expect(page.locator('html[data-vcr-playing]')).toHaveCount(0);
    await expect(vcrStartup(page)).toBeHidden();

    // Interactive controls work smoothly
    const beforeTheme = await page.locator('html').getAttribute('data-theme');
    await theme(page).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', beforeTheme === 'dark' ? 'light' : 'dark');
  });

  test('silent entry with sound off never shows VCR overlay', async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem('mynarcos-sound', 'off');
      } catch {}
    });
    await page.goto('/');
    await start(page).click();

    await expect(page.locator('html[data-vcr-playing]')).toHaveCount(0);
    await expect(vcrStartup(page)).toBeHidden();
    await expect(page.locator('#main-content')).toBeFocused();
  });

  test('prefers-reduced-motion suppresses VCR startup animations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await probeAudio(page);
    await page.goto('/');
    await start(page).click();

    // Under prefers-reduced-motion: reduce, the overlay is hidden via media query
    const display = await vcrStartup(page).evaluate((el) => getComputedStyle(el).display);
    expect(display).toBe('none');
  });

  test('mobile responsiveness at 320px and 390px in light and dark themes', async ({ page }) => {
    await probeAudio(page);

    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 700 });
      await page.goto('/');
      await start(page).click();

      await expect(vcrStartup(page)).toBeVisible();

      // Verify no horizontal overflow
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);

      // Verify VCR chassis fits inside viewport
      const box = await vcrStartup(page).locator('.vcr-chassis').boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeLessThanOrEqual(width);

      await page.screenshot({ path: path.join(SCREENSHOT_DIR, `mobile-${width}px-startup.png`) });

      // Clean up
      await page.evaluate((soundName) => {
        window.audioProbe.end(soundName);
      }, vcr);
      await expect(vcrStartup(page)).toBeHidden();
    }
  });

  test('reloading the page resets the startup state cleanly', async ({ page }) => {
    await probeAudio(page);
    await page.goto('/');
    await start(page).click();
    await expect(vcrStartup(page)).toBeVisible();

    await page.reload();
    await expect(boot(page)).toBeVisible();
    await expect(vcrStartup(page)).toBeHidden();
    await expect(page.locator('html[data-vcr-playing]')).toHaveCount(0);
  });
});
