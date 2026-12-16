import { openWorkspace, reloadWorkspace } from './workspace';
import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window {
    __themeLog?: string[];
  }
}

const STORAGE_KEY = 'mynarcos-theme';

async function logFirstPaintTheme(page: Page, preference?: 'light' | 'dark'): Promise<void> {
  await page.addInitScript((stored) => {
    if (stored) localStorage.setItem('mynarcos-theme', stored);
    window.__themeLog = [];
    // rAF observes the theme immediately before the first rendering opportunity.
    requestAnimationFrame(() => window.__themeLog?.push(document.documentElement.dataset.theme ?? 'missing'));
  }, preference);
}

async function themeState(page: Page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const style = getComputedStyle(root);
    return {
      theme: root.dataset.theme,
      source: root.dataset.themeSource,
      colorScheme: root.style.colorScheme,
      background: style.getPropertyValue('--bg').trim().toLowerCase(),
    };
  });
}

function conventionalToggle(page: Page) {
  return page.locator('header [data-theme-toggle]');
}

function lampToggle(page: Page) {
  return page.locator('.workbench [data-theme-toggle]');
}

async function expectPressed(page: Page, dark: boolean): Promise<void> {
  await expect(conventionalToggle(page)).toHaveAttribute('aria-pressed', String(dark));
  await expect(lampToggle(page)).toHaveAttribute('aria-pressed', String(dark));
}

async function sceneLighting(page: Page): Promise<Record<string, string>> {
  return page.locator('.workbench').evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      ambient: style.getPropertyValue('--wb-ambient').trim(),
      desk: style.getPropertyValue('--wb-desk-1').trim(),
      pool: style.getPropertyValue('--wb-pool-op').trim(),
    };
  });
}

test.describe('first paint system default', () => {
  test.describe('light operating system', () => {
    test.use({ colorScheme: 'light' });

    test('resolves light before first paint', async ({ page }) => {
      await logFirstPaintTheme(page);
      await openWorkspace(page);
      const state = await themeState(page);
      await expect.poll(() => page.evaluate(() => window.__themeLog?.[0])).toBe('light');
      expect(state.theme).toBe('light');
      expect(state.source).toBe('system');
      expect(state.colorScheme).toBe('light');
      expect(state.background).toBe('#f5efe5');
    });

    test('both controls toggle in sync, change scene lighting, and persist', async ({ page }) => {
      await openWorkspace(page);
      const conventional = conventionalToggle(page);
      const lamp = lampToggle(page);
      await expect(conventional).toBeVisible();
      await expect(lamp).toBeVisible();
      await expectPressed(page, false);

      const lightScene = await sceneLighting(page);
      await conventional.click();
      expect(await themeState(page)).toMatchObject({ theme: 'dark', source: 'manual', colorScheme: 'dark' });
      await expectPressed(page, true);
      const darkScene = await sceneLighting(page);
      expect(darkScene).not.toEqual(lightScene);

      await lamp.click();
      expect(await themeState(page)).toMatchObject({ theme: 'light', source: 'manual', colorScheme: 'light' });
      await expectPressed(page, false);

      await lamp.click();
      expect((await themeState(page)).theme).toBe('dark');
      await reloadWorkspace(page);
      expect((await themeState(page)).theme).toBe('dark');
      await expectPressed(page, true);
      expect(await sceneLighting(page)).toEqual(darkScene);
    });
  });

  test.describe('dark operating system', () => {
    test.use({ colorScheme: 'dark' });

    test('resolves dark before first paint', async ({ page }) => {
      await logFirstPaintTheme(page);
      await openWorkspace(page);
      const state = await themeState(page);
      await expect.poll(() => page.evaluate(() => window.__themeLog?.[0])).toBe('dark');
      expect(state.theme).toBe('dark');
      expect(state.source).toBe('system');
      expect(state.colorScheme).toBe('dark');
      expect(state.background).toBe('#100e10');
    });

    test('a manual light choice overrides the dark OS and survives reload', async ({ page }) => {
      await openWorkspace(page);
      await conventionalToggle(page).click();
      expect(await themeState(page)).toMatchObject({ theme: 'light', source: 'manual' });
      await expectPressed(page, false);
      await reloadWorkspace(page);
      expect(await themeState(page)).toMatchObject({ theme: 'light', source: 'manual' });
      await expectPressed(page, false);
    });
  });
});

for (const os of ['light', 'dark'] as const) {
  test(`persisted opposite preference is present before first paint on ${os} OS`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: os });
    const stored = os === 'light' ? 'dark' : 'light';
    await logFirstPaintTheme(page, stored);
    await openWorkspace(page);
    await expect.poll(() => page.evaluate(() => window.__themeLog?.[0])).toBe(stored);
    expect(await themeState(page)).toMatchObject({ theme: stored, source: 'manual' });
  });
}

test.describe('stored preferences', () => {
  test.use({ colorScheme: 'dark' });

  test('invalid stored value behaves as no preference and uses the OS', async ({ page }) => {
    await page.addInitScript((key) => localStorage.setItem(key, 'sepia'), STORAGE_KEY);
    await openWorkspace(page);
    expect(await themeState(page)).toMatchObject({ theme: 'dark', source: 'system' });
    await expectPressed(page, true);
  });

  test('denied storage access is caught and toggling still works in memory', async ({ page }) => {
    await page.addInitScript(() => {
      const fail = () => {
        throw new DOMException('Storage access denied', 'SecurityError');
      };
      Storage.prototype.getItem = fail;
      Storage.prototype.setItem = fail;
      Storage.prototype.removeItem = fail;
      Storage.prototype.clear = fail;
    });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));

    await openWorkspace(page);
    expect((await themeState(page)).theme).toBe('dark');
    await conventionalToggle(page).click();
    expect(await themeState(page)).toMatchObject({ theme: 'light', source: 'manual' });
    await expectPressed(page, false);
    await lampToggle(page).click();
    expect(await themeState(page)).toMatchObject({ theme: 'dark', source: 'manual' });
    await expectPressed(page, true);
    expect(errors).toEqual([]);
  });
});

test.describe('operating system changes', () => {
  test.use({ colorScheme: 'light' });

  test('follows the OS until a manual choice, then stops', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await openWorkspace(page);
    expect(await themeState(page)).toMatchObject({ theme: 'light', source: 'system' });

    await page.emulateMedia({ colorScheme: 'dark' });
    await expect.poll(async () => (await themeState(page)).theme).toBe('dark');
    expect((await themeState(page)).source).toBe('system');
    await expectPressed(page, true);

    await page.emulateMedia({ colorScheme: 'light' });
    await expect.poll(async () => (await themeState(page)).theme).toBe('light');
    await expectPressed(page, false);

    await conventionalToggle(page).click();
    expect(await themeState(page)).toMatchObject({ theme: 'dark', source: 'manual' });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForTimeout(200);
    expect(await themeState(page)).toMatchObject({ theme: 'dark', source: 'manual' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.waitForTimeout(200);
    expect((await themeState(page)).theme).toBe('dark');
  });
});

test.describe('cross-tab synchronization', () => {
  test.use({ colorScheme: 'light' });

  test('observes stored changes and returns to the OS on removal and clear', async ({ page }) => {
    const secondPage = await page.context().newPage();
    await openWorkspace(page);
    await openWorkspace(secondPage);
    expect((await themeState(secondPage)).theme).toBe('light');

    await conventionalToggle(page).click();
    await expect(secondPage.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(secondPage.locator('header [data-theme-toggle]')).toHaveAttribute('aria-pressed', 'true');
    await expect(secondPage.locator('.workbench [data-theme-toggle]')).toHaveAttribute('aria-pressed', 'true');

    await page.evaluate((key) => localStorage.removeItem(key), STORAGE_KEY);
    await expect(secondPage.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(secondPage.locator('html')).toHaveAttribute('data-theme-source', 'system');

    await conventionalToggle(page).click();
    await expect(secondPage.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(secondPage.locator('html')).toHaveAttribute('data-theme-source', 'manual');

    await conventionalToggle(page).click();
    await expect(secondPage.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(secondPage.locator('html')).toHaveAttribute('data-theme-source', 'manual');

    await page.evaluate(() => localStorage.clear());
    await expect(secondPage.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(secondPage.locator('html')).toHaveAttribute('data-theme-source', 'system');
    await secondPage.close();
  });
});

test.describe('reduced motion', () => {
  test.use({ colorScheme: 'light', reducedMotion: 'reduce' });

  test('removes smooth scrolling, transitions, and hover transforms', async ({ page }) => {
    await openWorkspace(page);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');

    const tagDurations = await page.locator('.wb-tag').evaluateAll((elements) =>
      elements.flatMap((el) =>
        getComputedStyle(el)
          .transitionDuration.split(',')
          .map((value) => Number.parseFloat(value)),
      ),
    );
    expect(tagDurations.length).toBeGreaterThan(0);
    expect(tagDurations.every((duration) => duration === 0)).toBe(true);

    const laptop = page.locator('.workbench [data-workbench-object="laptop"]');
    await page.locator('.workbench').scrollIntoViewIfNeeded();
    await laptop.hover();
    const translation = await page
      .locator('.wb-obj--laptop')
      .evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42);
    expect(translation).toBe(0);
  });
});

test('reduced motion keeps permanent workbench translations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openWorkspace(page);
  const scene = page.locator('.workbench');
  await scene.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);

  const groups = {
    toolbox: '.wb-obj--toolbox',
    envelope: '.wb-obj--envelope',
  } as const;
  const before: Record<string, { x: number; y: number }> = {};
  for (const [object, selector] of Object.entries(groups)) {
    const box = await page.locator(selector).boundingBox();
    expect(box, `${object} resting box`).not.toBeNull();
    before[object] = { x: box!.x, y: box!.y };
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [object, selector] of Object.entries(groups)) {
    await page.locator(`.workbench [data-workbench-object="${object}"]`).hover();
    await expect
      .poll(async () =>
        page.locator(selector).evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42),
      )
      .toBe(0);
    const after = await page.locator(selector).boundingBox();
    expect(after, `${object} reduced-motion box`).not.toBeNull();
    expect(Math.abs(after!.x - before[object].x), `${object} permanent x`).toBeLessThanOrEqual(1);
    expect(Math.abs(after!.y - before[object].y), `${object} permanent y`).toBeLessThanOrEqual(1);
  }
});

test('reduced motion preserves static lamp perspective', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openWorkspace(page);
  const lampOpening = page.locator('#scene-lamp ellipse[transform]').first();
  const original = await lampOpening.evaluate(el => getComputedStyle(el).transform);
  expect(original).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(lampOpening).toHaveCSS('transform', original);
});
