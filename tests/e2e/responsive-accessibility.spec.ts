import packageInfo from '../../package.json' with { type: 'json' };
import { openWorkspace } from './workspace';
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
const PAGE_TITLE = "mynarcOS";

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
        return { object, missing: true, centerX: 0, centerY: 0, fits: false, control: null };
      }
      const artRect = art.getBoundingClientRect();
      return {
        object,
        missing: false,
        centerX: artRect.x + artRect.width / 2,
        centerY: artRect.y + artRect.height / 2,
        fits:
          artRect.left >= controlRect.left - 0.5 &&
          artRect.top >= controlRect.top - 0.5 &&
          artRect.right <= controlRect.right + 0.5 &&
          artRect.bottom <= controlRect.bottom + 0.5,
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
    if (check.object === 'toolbox') {
      expect(check.fits, `${width}x${height} Toolbox artwork fits its control`).toBe(true);
    }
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
      await openWorkspace(page);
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

      const footnote = page.locator('.hero-footnote');
      await expect(footnote).toBeVisible();
      await expect(footnote).toHaveText(TAGLINE);
      const footnoteLayout = await footnote.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        const spans = Array.from(el.querySelectorAll(':scope > span'));
        return {
          display: spans.map((span) => getComputedStyle(span).display),
          counts: spans.length,
          noOverflow:
            el.scrollWidth <= el.clientWidth + 1 &&
            spans.every((span) => span.scrollWidth <= span.clientWidth + 1),
          inViewport: rect.left >= -1 && rect.right <= innerWidth + 1,
        };
      });
      expect(footnoteLayout.counts, 'tagline sentence spans').toBe(2);
      expect(footnoteLayout.display).toEqual(['inline-block', 'inline-block']);
      expect(footnoteLayout.noOverflow, 'tagline overflow').toBe(true);
      expect(footnoteLayout.inViewport, 'tagline within viewport').toBe(true);
      await expect(page.locator('.hero-footnote i')).toHaveCount(0);
      await expect(page.locator('aside.navigation')).not.toContainText('Curious by default');
      await expect(page.locator('.status-dot')).toHaveCount(0);

      const footer = page.locator('footer.status-bar');
      await expect(footer).toHaveCount(1);
      await expect(footer).toContainText('Workspace ready');
      await expect(page.locator('.workspace-led')).toHaveCount(1);
      await expect(footer.locator('.workspace-led')).toHaveCount(1);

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
    await openWorkspace(page);
    await expectNoAxeViolations(page, 'desktop light');
  });

  test('desktop dark theme', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ colorScheme: 'dark' });
    await openWorkspace(page);
    await expectNoAxeViolations(page, 'desktop dark');
  });

  for (const theme of THEMES) {
    test(`mobile navigation open, ${theme} theme`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ colorScheme: theme });
      await openWorkspace(page);
      const details = page.locator('aside.navigation details[data-mobile-menu]');
      await details.locator('summary').click();
      await expect(details).toHaveAttribute('open', '');
      await expect(details.locator('[data-nav-link]').first()).toBeVisible();
      await expectNoAxeViolations(page, `mobile navigation open ${theme}`);
    });

    test(`project inspector open, ${theme} theme`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ colorScheme: theme });
      await openWorkspace(page);
      await page.locator('[data-project-open="project-gamefest-tetrio"]').click();
      await expect(page.locator('#project-gamefest-tetrio')).toBeVisible();
      await expectNoAxeViolations(page, `project inspector open ${theme}`);
    });
  }
});

test.describe('workspace LED', () => {
  for (const theme of THEMES) {
    for (const viewportWidth of [390, 1440] as const) {
      for (const reducedMotion of ['no-preference', 'reduce'] as const) {
        test(`${theme} ${viewportWidth}px ${reducedMotion}: one static illuminated LED`, async ({ page }) => {
          await page.setViewportSize({ width: viewportWidth, height: viewportWidth === 390 ? 844 : 900 });
          await page.emulateMedia({ colorScheme: theme, reducedMotion });
          await openWorkspace(page);

          const led = page.locator('footer.status-bar .workspace-led');
          await expect(led).toHaveCount(1);
          await expect(led).toBeVisible();
          await expect(page.locator('.workspace-led')).toHaveCount(1);
          await expect(page.locator('footer.status-bar')).toContainText('Workspace ready');

          const probe = await led.evaluate((el) => {
            const style = getComputedStyle(el);
            const before = getComputedStyle(el, '::before');
            const after = getComputedStyle(el, '::after');
            const box = el.getBoundingClientRect();
            return {
              width: box.width,
              height: box.height,
              borderRadius: style.borderRadius,
              backgroundImage: style.backgroundImage,
              boxShadow: style.boxShadow,
              animationName: style.animationName,
              beforeAnimationName: before.animationName,
              afterAnimationName: after.animationName,
              transitionDurations: style.transitionDuration
                .split(',')
                .map((value) => Number.parseFloat(value)),
              runningAnimations: el.getAnimations().length,
            };
          });

          expect(probe.width).toBeGreaterThanOrEqual(7.5);
          expect(probe.width).toBeLessThanOrEqual(8.5);
          expect(probe.height).toBeGreaterThanOrEqual(7.5);
          expect(probe.height).toBeLessThanOrEqual(8.5);
          expect(probe.borderRadius).toBe('50%');
          expect(probe.backgroundImage).toContain('radial-gradient');
          expect(probe.boxShadow).not.toBe('none');
          expect(probe.animationName).toBe('none');
          expect(probe.beforeAnimationName).toBe('none');
          expect(probe.afterAnimationName).toBe('none');
          expect(probe.transitionDurations.every((duration) => duration === 0)).toBe(true);
          expect(probe.runningAnimations).toBe(0);
        });
      }
    }
  }
});

test.describe('public surface regression', () => {
  for (const theme of THEMES) {
    test(`${theme}: no runtime errors, metadata and copy intact`, async ({ page, baseURL }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      const failedResponses: string[] = [];
      const failedRequests: string[] = [];
      const origin = new URL(baseURL!).origin;

      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push(message.text());
      });
      page.on('pageerror', (error) => pageErrors.push(error.message));
      page.on('response', (response) => {
        if (new URL(response.url()).origin !== origin) return;
        if (response.status() >= 400) failedResponses.push(`${response.status()} ${response.url()}`);
      });
      page.on('requestfailed', (request) => {
        if (new URL(request.url()).origin !== origin) return;
        failedRequests.push(`${request.failure()?.errorText ?? 'failed'} ${request.url()}`);
      });

      await page.setViewportSize({ width: 1440, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await openWorkspace(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

      const toggle = page.locator('header [data-theme-toggle]');
      await toggle.click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme === 'dark' ? 'light' : 'dark');
      await toggle.click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

      await page.locator('.workbench [data-workbench-object="toolbox"]').click();
      await expect(page).toHaveURL(/#toolbox$/);
      await expect(page.locator('#toolbox')).toBeVisible();
      await page.locator('.workbench [data-workbench-object="envelope"]').click();
      await expect(page).toHaveURL(/#connect$/);
      await expect(page.locator('#connect')).toBeVisible();

      await page.locator('[data-project-open="project-myta-catalogue"]').click();
      const inspector = page.locator('#project-myta-catalogue');
      await expect(inspector).toBeVisible();
      await inspector.getByRole('button', { name: 'Close project inspector' }).click();
      await expect(inspector).toBeHidden();

      expect(await page.title()).toBe(PAGE_TITLE);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', PAGE_TITLE);
      await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', PAGE_TITLE);
      await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg');
      await expect(page.locator('link[rel="icon"]')).toHaveAttribute('type', 'image/svg+xml');

      const favicon = await page.request.get('/favicon.svg');
      expect(favicon.ok()).toBe(true);
      expect(favicon.headers()['content-type']).toContain('svg');

      const community = page.locator('#profile .profile-block').filter({
        has: page.getByRole('heading', { name: 'Community', exact: true }),
      });
      const entries = community.getByRole('listitem');
      await expect(entries).toHaveCount(2);
      await expect(entries.first().locator('strong')).toHaveText('CS Society USM');
      await expect(entries.first()).toContainText('Coordinator of Technical Department · 2026/2027');
      await expect(entries.first().getByRole('link')).toHaveAttribute(
        'href',
        'https://cssocietyusm.com/about/fredricko-emmory-pinso/',
      );
      const gdg = community.getByRole('listitem').filter({ hasText: 'Fullstack Development Department' });
      await expect(gdg).toHaveCount(1);
      await expect(gdg.locator('strong')).toHaveText('Google Developer Groups on Campus (GDGoC USM)');
      await expect(gdg).toContainText('Fullstack Development Department · Universiti Sains Malaysia');
      await expect(gdg.getByRole('link')).toHaveCount(0);
      await expect(page.getByText('Fullstack Development Department', { exact: false })).toHaveCount(1);
      await expect(page.locator('.footer-brand [aria-hidden]')).toHaveText('<.');
      await expect(page.locator('.footer-brand svg')).toHaveCount(0);
      await expect(page.locator('[data-version]')).toHaveText(`v${packageInfo.version}`);

      const languages = page.locator('#toolbox .skill-group').filter({
        has: page.locator('h3', { hasText: 'Languages' }),
      });
      await expect(languages).toHaveCount(1);
      await expect(languages).toContainText('Python (basic)');
      await expect(languages).toContainText('C++ (basic)');
      expect(await languages.innerText()).not.toMatch(/\b(proficien\w*|advanced|expert)\b/i);

      expect(consoleErrors, 'console errors').toEqual([]);
      expect(pageErrors, 'uncaught page errors').toEqual([]);
      expect(failedResponses, 'broken same-origin responses').toEqual([]);
      expect(failedRequests, 'failed same-origin requests').toEqual([]);
    });
  }
});
