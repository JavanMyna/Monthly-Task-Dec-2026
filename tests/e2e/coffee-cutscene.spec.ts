import { expect, test, type Page } from '@playwright/test';

const sipFile = 'coffeeSip.mp3';
const mug = (page: Page) => page.getByRole('button', { name: 'Drink coffee' });
const cutscene = (page: Page) => page.locator('[data-coffee-cutscene]');
const boost = (page: Page) => page.locator('[data-coffee-boost]');
const sipEvents = (page: Page) =>
  page.locator('html').evaluate((html) => JSON.parse(html.dataset.sipEvents ?? '[]') as string[]);

async function enter(page: Page) {
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.locator('[data-intro]')).toBeHidden();
}

test.beforeEach(async ({ page }) => {
  // Observe the supplied MP3 through native Web Audio, independently of the OST.
  await page.addInitScript((name) => {
    const clipBytes = new WeakSet<ArrayBuffer>();
    const sipBuffers = new WeakSet<AudioBuffer>();
    const fetchAsset = window.fetch;
    window.fetch = async (...args) => {
      const response = await fetchAsset(...args);
      if (response.url.endsWith(name)) {
        const read = response.arrayBuffer.bind(response);
        response.arrayBuffer = async () => {
          const bytes = await read();
          clipBytes.add(bytes);
          return bytes;
        };
      }
      return response;
    };
    const decode = BaseAudioContext.prototype.decodeAudioData;
    BaseAudioContext.prototype.decodeAudioData = async function (bytes) {
      const buffer = await decode.call(this, bytes);
      if (clipBytes.has(bytes)) sipBuffers.add(buffer);
      return buffer;
    };
    const record = (event: string) => {
      const html = document.documentElement;
      const events = JSON.parse(html.dataset.sipEvents ?? '[]') as string[];
      html.dataset.sipEvents = JSON.stringify([...events, event]);
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer && sipBuffers.has(this.buffer)) {
        record(document.querySelector<HTMLElement>('[data-coffee-cutscene]')?.dataset.phase ?? 'closed');
      }
      start.apply(this, args);
    };
    const stop = AudioBufferSourceNode.prototype.stop;
    AudioBufferSourceNode.prototype.stop = function (...args) {
      if (this.buffer && sipBuffers.has(this.buffer)) record('stopped');
      stop.apply(this, args);
    };
  }, sipFile);
});

test('the hotspot plays the preloaded sip once, restores focus, and expires the boost', async ({ page }) => {
  const sipResponse = page.waitForResponse(`**/${sipFile}`);
  await page.goto('/');
  expect((await sipResponse).ok()).toBe(true);
  await enter(page);
  await expect(cutscene(page)).toBeHidden();
  await mug(page).focus();
  await page.keyboard.press('Enter');
  await expect(cutscene(page)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close coffee cutscene' })).toBeFocused();

  await mug(page).dispatchEvent('click');
  await expect(cutscene(page)).toHaveAttribute('data-phase', 'sip');
  await expect.poll(() => sipEvents(page)).toEqual(['sip']);
  await expect(cutscene(page)).toHaveAttribute('data-phase', 'boost');
  await expect(cutscene(page).getByText('COFFEE BOOST')).toBeVisible();
  await expect(cutscene(page)).toBeHidden();
  await expect(mug(page)).toBeFocused();
  await expect(boost(page)).toHaveText('Coffee Boost');
  await expect(boost(page)).toHaveText('', { timeout: 11_000 });
});

test('Escape stops an active sip and close cancels a replay before audio starts', async ({ page }) => {
  await page.goto('/');
  await enter(page);
  await mug(page).click();
  await expect.poll(() => sipEvents(page)).toEqual(['sip']);
  await page.keyboard.press('Escape');
  await expect(cutscene(page)).toBeHidden();
  await expect(mug(page)).toBeFocused();
  await expect.poll(() => sipEvents(page)).toEqual(['sip', 'stopped']);
  await expect(boost(page)).toBeEmpty();

  await page.clock.install();
  await mug(page).click();
  await page.getByRole('button', { name: 'Close coffee cutscene' }).click();
  await page.clock.runFor(1000);
  await expect(cutscene(page)).toBeHidden();
  expect(await sipEvents(page)).toEqual(['sip', 'stopped']);

  await mug(page).click();
  await expect.poll(() => sipEvents(page)).toEqual(['sip', 'stopped', 'sip']);
});

test('a missing sip file leaves startup audio available and the cutscene completes', async ({ page }) => {
  await page.route(`**/${sipFile}`, (route) => route.abort());
  await page.goto('/');
  await enter(page);
  await expect(page.getByRole('button', { name: 'Sound', exact: true })).toHaveAttribute('title', 'Turn sound off');
  await mug(page).click();
  await expect(cutscene(page)).toBeVisible();
  await expect(cutscene(page)).toBeHidden();
  await expect(boost(page)).toHaveText('Coffee Boost');
  expect(await sipEvents(page)).toEqual([]);
});

test.describe('touch with sound off and reduced motion', () => {
  test.use({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });

  test('tapping the mug opens a static cutscene and displays a visible boost', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('mynarcos-sound', 'off'));
    await page.goto('/');
    await enter(page);
    const desk = page.locator('.workbench');
    await desk.scrollIntoViewIfNeeded();
    const cup = await desk.locator('.wb-prop--mug').boundingBox();
    expect(cup).not.toBeNull();
    await page.touchscreen.tap(cup!.x + cup!.width / 2, cup!.y + cup!.height / 2);
    await expect(cutscene(page)).toBeVisible();
    await expect(cutscene(page)).toHaveAttribute('data-phase', 'sip');
    await expect(cutscene(page).locator('.coffee-sprite')).toHaveCSS('animation-name', 'none');
    await expect(cutscene(page)).toBeHidden();
    await expect(boost(page)).toBeInViewport();
    await expect(boost(page)).toHaveText('Coffee Boost');
    expect(await sipEvents(page)).toEqual([]);
  });
});
