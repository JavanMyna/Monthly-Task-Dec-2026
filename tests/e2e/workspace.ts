import { expect, type Page } from '@playwright/test';

const configured = new WeakSet<Page>();

async function configureEntry(page: Page): Promise<void> {
  if (configured.has(page)) return;
  // Portfolio tests exercise the real entry UI with a short existing MP3.
  // The audio spec verifies the production asset allowlist and playback.
  await page.route('**/sfx/*.mp3', (route) =>
    route.fulfill({ path: 'public/sfx/clickMouse3.mp3', contentType: 'audio/mpeg' }),
  );
  await page.addInitScript(() => {
    try {
      localStorage.setItem('mynarcos-sound', 'off');
    } catch {}
  });
  configured.add(page);
}

async function enter(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.locator('[data-intro]')).toBeHidden();
}

export async function openWorkspace(page: Page, url = '/'): Promise<void> {
  await configureEntry(page);
  await page.goto(url);
  await enter(page);
}

export async function reloadWorkspace(page: Page): Promise<void> {
  await page.reload();
  await enter(page);
}
