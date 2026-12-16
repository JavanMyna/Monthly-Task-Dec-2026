import { openWorkspace } from './workspace';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = path.join(process.cwd(), 'docs', 'screenshots', 'v1.1', 'after');

const CONTACTS = [
  { label: 'GitHub', href: 'https://github.com/JavanMyna' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/fredricko-emmory-pinso-49b481449/' },
  { label: 'javanmyna.dev@gmail.com', href: 'mailto:javanmyna.dev@gmail.com' },
] as const;

const NAV_ITEMS = [
  { label: 'Home', href: '#home', path: '~/home' },
  { label: 'About', href: '#profile', path: '~/profile' },
  { label: 'Projects', href: '#projects', path: '~/projects' },
  { label: 'Toolbox', href: '#toolbox', path: '~/toolbox' },
  { label: 'Timeline', href: '#changelog', path: '~/changelog' },
  { label: 'Contact', href: '#connect', path: '~/connect' },
] as const;

const WORKBENCH_ACTIONS = [
  { object: 'laptop', href: '#projects' },
  { object: 'notebook', href: '#profile' },
  { object: 'toolbox', href: '#toolbox' },
  { object: 'envelope', href: '#connect' },
] as const;

test.describe('workspace navigation', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('six native links and hero CTAs reach their sections', async ({ page }) => {
    await openWorkspace(page);
    const nav = page.locator('aside.navigation [data-nav-link]');
    await expect(nav).toHaveCount(NAV_ITEMS.length);

    for (const item of NAV_ITEMS) {
      const link = page.locator(`aside.navigation [data-nav-link][href="${item.href}"]`);
      await expect(link).toHaveCount(1);
      await expect(link).toBeVisible();
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${item.href}$`));
      await expect(page.locator(item.href)).toBeVisible();
    }

    await openWorkspace(page);
    await page.locator('.hero-actions').getByRole('link', { name: 'View Projects' }).click();
    await expect(page).toHaveURL(/#projects$/);
    await expect(page.locator('#projects')).toBeVisible();

    await openWorkspace(page);
    await page.getByRole('link', { name: 'Contact Me' }).click();
    await expect(page).toHaveURL(/#connect$/);
    await expect(page.locator('#connect')).toBeVisible();
  });

  test('direct #projects link clears the sticky bar', async ({ page }) => {
    await openWorkspace(page, '/#projects');
    const heading = page.locator('#projects .section-heading');
    await expect(heading).toBeVisible();
    await expect
      .poll(async () => heading.evaluate((el) => el.getBoundingClientRect().top))
      .toBeGreaterThan(48);
    expect(new URL(page.url()).hash).toBe('#projects');
  });

  test('Back returns to the previous hash', async ({ page }) => {
    await openWorkspace(page);
    await page.locator('aside.navigation [data-nav-link][href="#profile"]').click();
    await expect(page).toHaveURL(/#profile$/);
    await page.locator('aside.navigation [data-nav-link][href="#projects"]').click();
    await expect(page).toHaveURL(/#projects$/);
    await page.goBack();
    await expect(page).toHaveURL(/#profile$/);
    await expect(page.locator('#profile')).toBeVisible();
  });

  test('scrolling exposes exactly one current link without pushing history', async ({ page }) => {
    await openWorkspace(page);
    const historyLength = await page.evaluate(() => history.length);
    await page.locator('#profile').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'auto' }));

    await expect(page.locator('[data-nav-link][aria-current="location"]')).toHaveCount(1);
    await expect(page.locator('[data-nav-link][href="#profile"]')).toHaveAttribute('aria-current', 'location');
    await expect(page.locator('[data-current-path]')).toHaveText('~/profile');
    expect(await page.evaluate(() => history.length)).toBe(historyLength);
    expect(new URL(page.url()).hash).toBe('');
  });

  test('scrolling to another section moves the current marker', async ({ page }) => {
    await openWorkspace(page);
    for (const id of ['projects', 'toolbox'] as const) {
      await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'auto' }));
      await expect(page.locator('[data-nav-link][aria-current="location"]')).toHaveCount(1);
      await expect(page.locator(`[data-nav-link][href="#${id}"]`)).toHaveAttribute('aria-current', 'location');
      await expect(page.locator('[data-current-path]')).toHaveText(`~/${id}`);
    }
  });

  test('skip link moves focus to main content', async ({ page }) => {
    await openWorkspace(page);
    const skip = page.locator('.skip-link');
    // Entry leaves focus on main. Traverse backwards to the first page control.
    for (let step = 0; step < 15 && !await skip.evaluate((link) => link === document.activeElement); step++) {
      await page.keyboard.press('Shift+Tab');
    }
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();
  });

  test('workbench objects navigate to their matched sections', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    const scene = page.locator('.workbench');
    for (const action of WORKBENCH_ACTIONS) {
      await openWorkspace(page);
      await scene.scrollIntoViewIfNeeded();
      const control = scene.locator(`[data-workbench-object="${action.object}"]`);
      await expect(control).toBeVisible();
      await control.click();
      await expect(page).toHaveURL(new RegExp(`${action.href}$`));
      await expect(page.locator(action.href)).toBeVisible();
    }
  });

  test('workbench controls meet 44px targets without overlapping', async ({ page }) => {
    await openWorkspace(page);
    const scene = page.locator('.workbench');
    await scene.scrollIntoViewIfNeeded();
    const sceneBox = await scene.boundingBox();
    expect(sceneBox).not.toBeNull();

    const boxes = await scene.locator('[data-workbench-object]').evaluateAll((elements) =>
      elements.map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          object: el.getAttribute('data-workbench-object') ?? '',
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
        };
      }),
    );
    expect(boxes.map((box) => box.object).sort()).toEqual(
      ['envelope', 'lamp', 'laptop', 'notebook', 'toolbox'].sort(),
    );

    for (const box of boxes) {
      expect(box.width, `${box.object} width`).toBeGreaterThanOrEqual(44);
      expect(box.height, `${box.object} height`).toBeGreaterThanOrEqual(44);
      expect(box.x, `${box.object} left edge`).toBeGreaterThanOrEqual(sceneBox!.x - 1);
      expect(box.y, `${box.object} top edge`).toBeGreaterThanOrEqual(sceneBox!.y - 1);
      expect(box.x + box.width, `${box.object} right edge`).toBeLessThanOrEqual(
        sceneBox!.x + sceneBox!.width + 1,
      );
      expect(box.y + box.height, `${box.object} bottom edge`).toBeLessThanOrEqual(
        sceneBox!.y + sceneBox!.height + 1,
      );
    }

    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i];
        const b = boxes[j];
        const separated =
          a.x + a.width <= b.x + 0.5 ||
          b.x + b.width <= a.x + 0.5 ||
          a.y + a.height <= b.y + 0.5 ||
          b.y + b.height <= a.y + 0.5;
        expect(separated, `${a.object} and ${b.object} overlap`).toBe(true);
      }
    }
  });

  test('workbench hover and keyboard focus reveal the matching label and highlight', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await openWorkspace(page);
    const scene = page.locator('.workbench');
    await scene.scrollIntoViewIfNeeded();
    const sceneBox = await scene.boundingBox();
    expect(sceneBox).not.toBeNull();
    const maxUpwardShift = (3 * sceneBox!.width) / 960 + 1;
    await page.mouse.move(0, 0);

    const expectations = [
      { object: 'laptop', tag: 'Projects', group: '.wb-obj--laptop' },
      { object: 'notebook', tag: 'About', group: '.wb-obj--notebook' },
      { object: 'toolbox', tag: 'Toolbox', group: '.wb-obj--toolbox' },
      { object: 'lamp', tag: 'Desk lamp · theme', group: '.wb-obj--lamp' },
      { object: 'envelope', tag: 'Contact', group: '.wb-obj--envelope' },
    ] as const;

    const restingBoxes = new Map<string, { x: number; y: number }>();
    for (const item of expectations) {
      const box = await page.locator(item.group).boundingBox();
      expect(box, `${item.object} resting box`).not.toBeNull();
      restingBoxes.set(item.object, { x: box!.x, y: box!.y });
    }

    for (const item of expectations) {
      const control = scene.locator(`[data-workbench-object="${item.object}"]`);
      await control.hover();
      const tag = control.locator('.wb-tag');
      if (item.object === 'lamp') {
        await expect(tag.locator('.wb-tag__full')).toHaveText(item.tag);
      } else {
        await expect(tag, `${item.object} tag text`).toHaveText(item.tag);
      }
      await expect(tag, `${item.object} hover tag`).toHaveCSS('opacity', '1');
      await expect
        .poll(async () =>
          page
            .locator(item.group)
            .evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42),
        )
        .toBeLessThanOrEqual(-2);

      const resting = restingBoxes.get(item.object)!;
      const hovered = await page.locator(item.group).boundingBox();
      expect(hovered, `${item.object} hovered box`).not.toBeNull();
      expect(
        Math.abs(hovered!.x - resting.x),
        `${item.object} keeps its permanent horizontal translation`,
      ).toBeLessThanOrEqual(1);
      const upwardShift = resting.y - hovered!.y;
      expect(upwardShift, `${item.object} hover shifts downward`).toBeGreaterThanOrEqual(-1);
      expect(
        upwardShift,
        `${item.object} hover shift stays within the scaled translate`,
      ).toBeLessThanOrEqual(maxUpwardShift);
    }

    await page.mouse.move(0, 0);
    const laptop = scene.locator('[data-workbench-object="laptop"]');
    await page.getByRole('link', { name: 'Contact Me' }).focus();
    await page.keyboard.press('Tab');
    await expect(laptop).toBeFocused();
    await expect(laptop.locator('.wb-tag')).toHaveCSS('opacity', '1');
    await expect
      .poll(async () =>
        page
          .locator('.wb-obj--laptop')
          .evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42),
      )
      .toBeLessThanOrEqual(-2);
    await expect(laptop).toHaveCSS('outline-style', 'solid');
    mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.locator('.scene-column').screenshot({
      path: path.join(SCREENSHOT_DIR, 'workbench-focus-dark.png'),
    });
  });
});

test.describe('contact brand links', () => {
  for (const theme of ['light', 'dark'] as const) {
    for (const width of [390, 1440] as const) {
      test(`${width}px ${theme}: brand icons keep names, hrefs and sizing`, async ({ page }) => {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        await page.emulateMedia({ colorScheme: theme });
        await openWorkspace(page);
        const links = page.locator('.connect-links');
        await links.scrollIntoViewIfNeeded();

        for (const contact of CONTACTS) {
          const link = links.getByRole('link', { name: contact.label, exact: true });
          await expect(link).toHaveCount(1);
          await expect(link).toBeVisible();
          await expect(link).toHaveAttribute('href', contact.href);
          const icon = link.locator('svg');
          await expect(icon).toHaveCount(1);
          await expect(icon).toHaveAttribute('aria-hidden', 'true');
          await expect(icon).toHaveAttribute('focusable', 'false');
          await expect(icon.locator('title')).toHaveCount(0);
          await expect(link.locator('span[aria-hidden="true"]')).toHaveCount(1);
          expect(
            await link.evaluate((el) => el.getBoundingClientRect().right <= innerWidth + 1),
            `${contact.label} link within viewport`,
          ).toBe(true);
        }

        const iconBoxes = await page
          .locator('.connect-links .contact-label > svg')
          .evaluateAll((elements) =>
            elements.map((el) => {
              const rect = el.getBoundingClientRect();
              return { width: rect.width, height: rect.height };
            }),
          );
        expect(iconBoxes, 'three contact icons').toHaveLength(3);
        for (const box of iconBoxes) {
          expect(box.width).toBeGreaterThanOrEqual(19.5);
          expect(box.width).toBeLessThanOrEqual(20.5);
          expect(box.height).toBeGreaterThanOrEqual(19.5);
          expect(box.height).toBeLessThanOrEqual(20.5);
        }
        const widths = iconBoxes.map((box) => box.width);
        expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(0.5);
      });
    }
  }
});

test.describe('mobile navigation', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('keyboard opens and closes the native details menu', async ({ page }) => {
    await openWorkspace(page);
    const details = page.locator('aside.navigation details[data-mobile-menu]');
    const summary = details.locator('summary');
    await expect(details).not.toHaveAttribute('open', '');
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(details).toHaveAttribute('open', '');
    await expect(details.locator('[data-nav-link]').first()).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(details).not.toHaveAttribute('open', '');
    await expect(summary).toBeFocused();
  });

  test('selecting a menu link closes the menu and reveals the section', async ({ page }) => {
    await openWorkspace(page);
    const details = page.locator('aside.navigation details[data-mobile-menu]');
    await details.locator('summary').focus();
    await page.keyboard.press('Enter');
    const link = details.locator('[data-nav-link][href="#toolbox"]');
    await link.focus();
    await page.keyboard.press('Enter');
    await expect(details).not.toHaveAttribute('open', '');
    await expect(page).toHaveURL(/#toolbox$/);
    await expect(page.locator('#toolbox .section-heading')).toBeVisible();
    await expect(page.locator('[data-current-path]')).toHaveText('~/toolbox');
  });
});

test.describe('fixed test clock', () => {
  test.use({ timezoneId: 'America/New_York' });

  test('displays 12:34 Malaysian time for 2026-12-05T04:34:00Z', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-05T04:34:00Z'));
    await openWorkspace(page);
    const clock = page.locator('[data-clock]');
    await expect(clock).toHaveText('12:34');
    await expect(clock).toHaveAttribute('datetime', /^2026-12-05T04:34:00/);
  });
});

test.describe('without JavaScript', () => {
  test('essential content and direct project links remain usable', async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL,
      javaScriptEnabled: false,
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    await page.goto('/');

    await expect(page.locator('#hero-heading')).toContainText('I build things.');
    await expect(page.locator('#hero-heading')).toContainText('I stay curious.');
    await expect(page.locator('.hero .identity')).toHaveText('Fredricko Emmory Pinso');
    await expect(page.locator('.hero-footnote')).toHaveText('Curious by default. Built with intention.');
    await expect(page.locator('aside.navigation [data-nav-link][href="#profile"]')).toBeVisible();
    await page.locator('aside.navigation [data-nav-link][href="#profile"]').click();
    await expect(page).toHaveURL(/#profile$/);
    await expect(page.locator('#profile .section-heading')).toBeVisible();
    await expect(page.locator('#profile')).toContainText('Intelligent Computing');
    await expect(page.locator('#profile')).toContainText('Kolej Matrikulasi Labuan');
    await expect(page.locator('.timeline > li')).toHaveCount(8);
    await expect(page.locator('.project-card')).toHaveCount(2);
    await expect(page.locator('#connect')).toContainText('javanmyna.dev@gmail.com');
    for (const contact of CONTACTS) {
      const link = page.locator('.connect-links').getByRole('link', { name: contact.label, exact: true });
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute('href', contact.href);
      await expect(link.locator('svg[aria-hidden="true"][focusable="false"]')).toHaveCount(1);
    }

    for (const item of WORKBENCH_ACTIONS) {
      const control = page.locator(`.workbench [data-workbench-object="${item.object}"]`);
      await expect(control).toBeVisible();
      await expect(control).toHaveAttribute('href', item.href);
    }
    await expect(page.locator('.workbench [data-workbench-object="lamp"]')).toBeHidden();

    await expect(page.locator('[data-project-open]')).toHaveCount(2);
    for (const button of await page.locator('[data-project-open]').all()) {
      await expect(button).toBeHidden();
    }
    await expect(page.locator('[data-theme-toggle]')).toHaveCount(2);
    for (const toggle of await page.locator('[data-theme-toggle]').all()) {
      await expect(toggle).toBeHidden();
    }

    const expectedLinks = [
      ['[data-project-card="myta-catalogue"]', 'https://github.com/JavanMyna/myta-catalogue', 'https://javanmyna.fyi/'],
      ['[data-project-card="gamefest-tetrio"]', 'https://github.com/GDGoC-USM/gamefest-tetrio-2026', 'https://gamefest-tetrio-2026.web.app/'],
    ] as const;
    for (const [card, repository, live] of expectedLinks) {
      const links = page.locator(`${card} .project-links a`);
      await expect(links.nth(0)).toHaveAttribute('href', repository);
      await expect(links.nth(1)).toHaveAttribute('href', live);
      await expect(links.nth(0)).toBeVisible();
      await expect(links.nth(1)).toBeVisible();
    }

    await context.close();
  });
});

test('every workbench destination supports keyboard activation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const action of WORKBENCH_ACTIONS) {
    await openWorkspace(page);
    const control = page.locator(`[data-workbench-object="${action.object}"]`);
    await control.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`${action.href}$`));
  }
  await openWorkspace(page);
  const lamp = page.locator('.workbench [data-theme-toggle]');
  const before = await page.locator('html').getAttribute('data-theme');
  await lamp.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', before === 'dark' ? 'light' : 'dark');
  await expect(page.locator('header [data-theme-toggle]')).toHaveAttribute('aria-pressed', before === 'dark' ? 'false' : 'true');
});

test('coarse-pointer workbench labels and all five one-tap actions work', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    for (const action of WORKBENCH_ACTIONS) {
      await openWorkspace(page);
      const control = page.locator(`[data-workbench-object="${action.object}"]`);
      await control.scrollIntoViewIfNeeded();
      const label = control.locator('.wb-tag');
      await expect(label).toHaveCSS('opacity', '1');
      if (action.object === 'toolbox') await label.tap();
      else await control.tap();
      await expect(page).toHaveURL(new RegExp(`${action.href}$`));
    }
    await openWorkspace(page);
    const lamp = page.locator('.workbench [data-theme-toggle]');
    await expect(lamp.locator('.wb-tag')).toHaveCSS('opacity', '1');
    const before = await page.locator('html').getAttribute('data-theme');
    await lamp.tap();
    await expect(page.locator('html')).toHaveAttribute('data-theme', before === 'dark' ? 'light' : 'dark');
    await expect(page.locator('header [data-theme-toggle]')).toHaveAttribute('aria-pressed', before === 'dark' ? 'false' : 'true');
  } finally { await context.close(); }
});

test('no-JS navigation remains operable after closing on mobile and resizing', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const width of [768, 1440]) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/');
      const menu = page.locator('[data-mobile-menu]');
      await menu.locator('summary').click();
      await expect(menu).not.toHaveAttribute('open', '');
      await page.setViewportSize({ width, height: 900 });
      await expect(menu.locator('summary')).toBeVisible();
      await menu.locator('summary').click();
      await expect(menu.locator('[data-nav-link]')).toHaveCount(6);
      for (const link of await menu.locator('[data-nav-link]').all()) await expect(link).toBeVisible();
    }
  } finally { await context.close(); }
});
