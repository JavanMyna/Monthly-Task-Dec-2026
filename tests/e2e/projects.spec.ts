import { openWorkspace } from './workspace';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const PROJECTS = [
  {
    id: 'myta-catalogue',
    name: 'MytaCatalogue',
    period: 'July 2026',
    role: 'Designer & developer',
    status: 'Live',
    description:
      'My personal portfolio, with a clickable room, creative galleries, and a Supabase-backed guestbook.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Supabase', 'PostgreSQL', 'GitHub Pages'],
    repository: 'https://github.com/JavanMyna/myta-catalogue',
    live: 'https://javanmyna.fyi/',
  },
  {
    id: 'gamefest-tetrio',
    name: 'GameFest TETR.IO Showdown',
    period: 'November 2026',
    role: 'Developer & maintainer · team project',
    status: 'Event completed · demo online',
    description:
      'A team-built platform for tournament results, audience predictions, rankings, and an administrator-operated Lucky Draw.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Firebase Authentication', 'Cloud Firestore', 'Firebase Hosting'],
    repository: 'https://github.com/GDGoC-USM/gamefest-tetrio-2026',
    live: 'https://gamefest-tetrio-2026.web.app/',
  },
] as const;

const SCREENSHOT_DIR = path.join(process.cwd(), 'docs', 'screenshots', 'v1.1', 'after');

function card(page: Page, id: string) {
  return page.locator(`[data-project-card="${id}"]`);
}

function trigger(page: Page, id: string) {
  return page.locator(`[data-project-open="project-${id}"]`);
}

function dialog(page: Page, id: string) {
  return page.locator(`#project-${id}`);
}

async function expectFocusInside(page: Page, selector: string): Promise<void> {
  await expect
    .poll(async () =>
      page.evaluate((dialogSelector) => {
        const element = document.querySelector(dialogSelector);
        // Native modality permits browser-chrome focus, never background page controls.
        return Boolean(element?.matches(':modal') && (element.contains(document.activeElement) || !document.hasFocus()));
      }, selector),
    )
    .toBe(true);
}

test.describe('project cards', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  for (const project of PROJECTS) {
    test(`${project.id}: card shows description, stack, role, status, and direct links`, async ({
      page,
    }) => {
      await openWorkspace(page);
      const projectCard = card(page, project.id);
      await expect(projectCard).toBeVisible();
      await expect(projectCard.locator('h3')).toHaveText(project.name);
      if (project.id === 'myta-catalogue') {
        await expect(projectCard.locator('figcaption')).toHaveText('Inside MytaCatalogue');
      }
      await expect(projectCard).toContainText(project.period);
      await expect(projectCard).toContainText(project.status);
      await expect(projectCard.locator('.project-role')).toHaveText(project.role);
      await expect(projectCard).toContainText(project.description);
      for (const technology of project.technologies) {
        await expect(projectCard.locator('.tag', { hasText: technology })).toHaveCount(1);
      }

      const repositoryLink = projectCard.getByRole('link', { name: /Repository/ });
      const liveLink = projectCard.getByRole('link', { name: /Live demo/ });
      await expect(repositoryLink).toHaveAttribute('href', project.repository);
      await expect(liveLink).toHaveAttribute('href', project.live);
      for (const link of [repositoryLink, liveLink]) {
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', /noopener/);
        await expect(link).toHaveAttribute('rel', /noreferrer/);
        await expect(link).toBeVisible();
      }

      const inspect = trigger(page, project.id);
      await expect(inspect).toBeVisible();
      await expect(inspect).toBeEnabled();
    });
  }
});

test.describe('project inspectors', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  for (const project of PROJECTS) {
    test(`${project.id}: keyboard opens, traps focus, closes every way, and restores focus`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: 'dark' });
      await openWorkspace(page);
      const projectCard = card(page, project.id);
      const inspect = trigger(page, project.id);
      const inspector = dialog(page, project.id);
      const close = inspector.getByRole('button', { name: 'Close project inspector' });
      const dialogSelector = `#project-${project.id}`;

      await expect(projectCard).toBeVisible();
      await inspect.focus();
      await page.keyboard.press('Enter');
      await expect(inspector).toBeVisible();
      await expect(inspector).toHaveJSProperty('tagName', 'DIALOG');
      await expect(inspector).toHaveAttribute('aria-labelledby', `project-${project.id}-title`);
      await expect(inspector).toHaveAttribute('aria-describedby', `project-${project.id}-summary`);
      await expect(inspector.locator('h2')).toHaveText(project.name);
      await expect(close).toBeFocused();

      if (project.id === 'myta-catalogue') {
        await expect(inspector.locator('figcaption')).toHaveText([
          'MytaCatalogue start screen',
          'Inside MytaCatalogue',
        ]);
        for (const preview of await inspector.locator('.project-preview img').all()) {
          await preview.scrollIntoViewIfNeeded();
          await expect.poll(() =>
            preview.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0),
          ).toBe(true);
        }
        await close.focus();
      } else {
        await expect(inspector.locator('figcaption')).toHaveCount(1);
      }

      for (let step = 0; step < 10; step += 1) {
        await page.keyboard.press('Tab');
        await expectFocusInside(page, dialogSelector);
      }
      for (let step = 0; step < 5; step += 1) {
        await page.keyboard.press('Shift+Tab');
        await expectFocusInside(page, dialogSelector);
      }

      await page.keyboard.press('Escape');
      await expect(inspector).toBeHidden();
      await expect(inspect).toBeFocused();

      await inspect.click();
      await expect(inspector).toBeVisible();
      await close.click();
      await expect(inspector).toBeHidden();
      await expect(inspect).toBeFocused();

      await inspect.click();
      await expect(inspector).toBeVisible();
      await page.mouse.click(5, 5);
      await expect(inspector).toBeHidden();
      await expect(inspect).toBeFocused();

      await inspect.click();
      await expect(inspector).toBeVisible();
      await inspector.locator('.dialog-body').click({ position: { x: 6, y: 6 } });
      await expect(inspector).toBeVisible();
      await inspector.click({ position: { x: 6, y: 6 } });
      await expect(inspector).toBeVisible();
      await expect(inspector).toContainText(project.description);
      await expect(inspector).toContainText(project.role);
      await expect(inspector.getByRole('link', { name: /Repository/ })).toHaveAttribute(
        'href',
        project.repository,
      );
      await expect(inspector.getByRole('link', { name: /Live demo/ })).toHaveAttribute(
        'href',
        project.live,
      );

      if (project.id === 'myta-catalogue') {
        mkdirSync(SCREENSHOT_DIR, { recursive: true });
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'inspector-open-dark.png') });
      }
      await close.click();
      await expect(inspector).toBeHidden();
      await expect(inspect).toBeFocused();
    });
  }
});

test.describe('project inspectors on mobile', () => {
  test.use({ viewport: { width: 360, height: 844 } });

  for (const project of PROJECTS) {
    test(`${project.id}: fits the 360px viewport and scrolls to links`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'light' });
      await openWorkspace(page);
      const inspect = trigger(page, project.id);
      const inspector = dialog(page, project.id);
      const close = inspector.getByRole('button', { name: 'Close project inspector' });

      await expect(inspect).toBeVisible();
      await inspect.click();
      await expect(inspector).toBeVisible();
      await expect(close).toBeFocused();

      const box = await inspector.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(15);
      expect(box!.y).toBeGreaterThanOrEqual(15);
      expect(box!.x + box!.width).toBeLessThanOrEqual(360 - 15);
      expect(box!.y + box!.height).toBeLessThanOrEqual(844 - 15);
      expect(box!.width).toBeLessThanOrEqual(360);

      const heading = inspector.locator('h2');
      await expect(heading).toBeVisible();
      expect(await heading.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);

      await inspector.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
      const liveLink = inspector.getByRole('link', { name: /Live demo/ });
      await liveLink.scrollIntoViewIfNeeded();
      await expect(liveLink).toBeVisible();
      await expect(close).toBeVisible();

      await close.click();
      await expect(inspector).toBeHidden();
      await expect(inspect).toBeFocused();
    });
  }
});
