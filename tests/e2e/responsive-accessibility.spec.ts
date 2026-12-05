import { mkdirSync } from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const VIEWPORTS = [
  { width: 360, height: 844 },
  { width: 390, height: 844 },
  { width: 768, height: 900 },
  { width: 1024, height: 900 },
  { width: 1440, height: 900 },
  { width: 1920, height: 900 },
] as const;

const SECTION_IDS = ['home', 'profile', 'projects', 'toolbox', 'changelog', 'connect'] as const;
const THEMES = ['light', 'dark'] as const;
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
const ARTIFACT_DIR = path.join(process.cwd(), 'artifacts', 'screenshots');
const SCREENSHOT_DIR = path.join(process.cwd(), 'docs', 'screenshots', 'v1.1', 'after');
const TAGLINE = 'Curious by default. Built with intention.';
const PAGE_TITLE = "mynarcOS: Fredricko Emmory Pinso | The Builder's Workbench";

async function expectWorkbenchGeometry(page: Page, width: number, height: number): Promise<void> {
  const workbench = page.locator('.workbench');
  await workbench.scrollIntoViewIfNeeded();
  await expect(workbench).toBeVisible();
  // Park the pointer away from the scene so incidental hover does not shift the art.
  await page.mouse.move(0, 0);
  const sceneBox = await workbench.boundingBox();
  expect(sceneBox, 'workbench scene box').not.toBeNull();
  expect(sceneBox!.width).toBeGreaterThan(0);
  expect(sceneBox!.height).toBeGreaterThan(0);

  const boxes = await workbench.locator('[data-workbench-object]').evaluateAll((elements) =>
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
    expect(box.width, `${width}x${height} ${box.object} width`).toBeGreaterThanOrEqual(44);
    expect(box.height, `${width}x${height} ${box.object} height`).toBeGreaterThanOrEqual(44);
    expect(box.x, `${width}x${height} ${box.object} left`).toBeGreaterThanOrEqual(sceneBox!.x - 1);
    expect(box.y, `${width}x${height} ${box.object} top`).toBeGreaterThanOrEqual(sceneBox!.y - 1);
    expect(box.x + box.width, `${width}x${height} ${box.object} right`).toBeLessThanOrEqual(
      sceneBox!.x + sceneBox!.width + 1,
    );
    expect(box.y + box.height, `${width}x${height} ${box.object} bottom`).toBeLessThanOrEqual(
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
      expect(separated, `${width}x${height} ${a.object} overlaps ${b.object}`).toBe(true);
    }
  }

  const artChecks = await workbench.evaluate((root) =>
    Array.from(root.querySelectorAll<HTMLElement>('[data-workbench-object]')).map((control) => {
      const object = control.getAttribute('data-workbench-object') ?? '';
      const art = root.querySelector(`.wb-obj--${object}`);
      const controlRect = control.getBoundingClientRect();
      if (!art) {
        return { object, missing: true, centerX: 0, centerY: 0, control: null };
      }
      const artRect = art.getBoundingClientRect();
      return {
        object,
        missing: false,
        centerX: artRect.x + artRect.width / 2,
        centerY: artRect.y + artRect.height / 2,
        control: {
          x: controlRect.x,
          y: controlRect.y,
          width: controlRect.width,
          height: controlRect.height,
        },
      };
    }),
  );
  for (const check of artChecks) {
    expect(check.missing, `${width}x${height} ${check.object} art group present`).toBe(false);
    const control = check.control!;
    expect(
      check.centerX,
      `${width}x${height} ${check.object} art center left of control`,
    ).toBeGreaterThanOrEqual(control.x - 0.5);
    expect(
      check.centerX,
      `${width}x${height} ${check.object} art center right of control`,
    ).toBeLessThanOrEqual(control.x + control.width + 0.5);
    expect(
      check.centerY,
      `${width}x${height} ${check.object} art center above control`,
    ).toBeGreaterThanOrEqual(control.y - 0.5);
    expect(
      check.centerY,
      `${width}x${height} ${check.object} art center below control`,
    ).toBeLessThanOrEqual(control.y + control.height + 0.5);
  }
}

async function expectNoAxeViolations(page: Page, label: string): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(
    results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.map((node) => node.target),
    })),
    `${label} axe violations`,
  ).toEqual([]);
}

for (const theme of THEMES) {
  for (const viewport of VIEWPORTS) {
    test(`${theme} at ${viewport.width}px: layout, workbench, and inspector fit`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.emulateMedia({ colorScheme: theme });
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1),
        'horizontal overflow',
      ).toBe(true);

      const identity = page.locator('.hero .identity');
      await expect(identity).toHaveText('Fredricko Emmory Pinso');
      await expect(identity).toBeVisible();
      expect(
        await identity.evaluate(
          (el) => el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().right <= innerWidth + 1,
        ),
        'real name wrapping',
      ).toBe(true);

      for (const id of SECTION_IDS) {
        await expect(page.locator(`#${id}`)).toBeVisible();
      }
      await expect(page.locator('#hero-heading')).toBeVisible();
      const primaryCta = page.locator('.hero-actions a[href="#projects"]');
      await expect(primaryCta).toBeVisible();
      expect(
        await primaryCta.evaluate((el) => el.getBoundingClientRect().right <= innerWidth + 1),
        'hero CTA within viewport',
      ).toBe(true);

      await expectWorkbenchGeometry(page, viewport.width, viewport.height);

      const layout = await page.evaluate(() => {
        const rect = (selector: string) => {
          const element = document.querySelector(selector);
          if (!element) return null;
          const box = element.getBoundingClientRect();
          return {
            x: box.x,
            y: box.y,
            width: box.width,
            height: box.height,
            position: getComputedStyle(element).position,
          };
        };
        return {
          header: rect('.system-bar'),
          navigation: rect('.navigation'),
          status: rect('.status-bar'),
          main: rect('main'),
          bodyPaddingBottom: Number.parseFloat(getComputedStyle(document.body).paddingBottom),
        };
      });

      expect(layout.header, 'system bar').not.toBeNull();
      expect(layout.header!.position).toBe('sticky');
      expect(layout.header!.height).toBeLessThanOrEqual(64);
      expect(layout.header!.y).toBeGreaterThanOrEqual(0);

      if (viewport.width >= 1024) {
        expect(layout.navigation!.position).toBe('fixed');
        expect(layout.main!.x).toBeGreaterThanOrEqual(layout.navigation!.x + layout.navigation!.width - 1);
        expect(layout.status!.position).toBe('fixed');
        expect(layout.bodyPaddingBottom).toBeGreaterThanOrEqual(layout.status!.height - 1);
      } else if (viewport.width >= 768) {
        expect(layout.navigation!.position).toBe('sticky');
        expect(layout.main!.x).toBeGreaterThanOrEqual(0);
        expect(layout.status!.position).toBe('fixed');
        expect(layout.bodyPaddingBottom).toBeGreaterThanOrEqual(layout.status!.height - 1);
      } else {
        expect(layout.navigation!.position).not.toBe('fixed');
        expect(layout.status!.position).toBe('static');
      }

      const inspect = page.locator('[data-project-open="project-myta-catalogue"]');
      await expect(inspect).toBeVisible();
      await inspect.click();
      const inspector = page.locator('#project-myta-catalogue');
      await expect(inspector).toBeVisible();
      const inspectorBox = await inspector.boundingBox();
      expect(inspectorBox, 'inspector box').not.toBeNull();
      expect(inspectorBox!.x).toBeGreaterThanOrEqual(0);
      expect(inspectorBox!.y).toBeGreaterThanOrEqual(0);
      expect(inspectorBox!.x + inspectorBox!.width).toBeLessThanOrEqual(viewport.width + 1);
      expect(inspectorBox!.y + inspectorBox!.height).toBeLessThanOrEqual(viewport.height + 1);
      await expect(inspector.getByRole('button', { name: 'Close project inspector' })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(inspector).toBeHidden();
      await page.evaluate(() => {
        (document.activeElement as HTMLElement | null)?.blur();
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

      mkdirSync(ARTIFACT_DIR, { recursive: true });
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, `${theme}-${viewport.width}x${viewport.height}.png`),
        fullPage: true,
      });

      if (viewport.width === 1440 || viewport.width === 390) {
        mkdirSync(SCREENSHOT_DIR, { recursive: true });
        const device = viewport.width === 1440 ? 'desktop' : 'mobile';
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${device}-${theme}-${viewport.width}.png`),
          fullPage: true,
        });
      }
    });
  }
}

test.describe('axe WCAG 2 A/AA, 2.1 AA, 2.2 AA', () => {
  test('desktop light theme', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expectNoAxeViolations(page, 'desktop light');
  });

  test('desktop dark theme', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expectNoAxeViolations(page, 'desktop dark');
  });

  for (const theme of THEMES) {
    test(`mobile navigation open, ${theme} theme`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ colorScheme: theme });
      await page.goto('/');
      const details = page.locator('aside.navigation details[data-mobile-menu]');
      await details.locator('summary').click();
      await expect(details).toHaveAttribute('open', '');
      await expect(details.locator('[data-nav-link]').first()).toBeVisible();
      await expectNoAxeViolations(page, `mobile navigation open ${theme}`);
    });

    test(`project inspector open, ${theme} theme`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ colorScheme: theme });
      await page.goto('/');
      await page.locator('[data-project-open="project-gamefest-tetrio"]').click();
      await expect(page.locator('#project-gamefest-tetrio')).toBeVisible();
      await expectNoAxeViolations(page, `project inspector open ${theme}`);
    });
  }
});
