#!/usr/bin/env node
/**
 * Audit the rendered site and its public destinations.
 *
 * Usage: node scripts/check-links.mjs [base-url]
 *   base-url defaults to http://127.0.0.1:4321
 *
 * The script renders the built page with Playwright, then checks:
 * - local document anchors, fragments and referenced local assets;
 * - every visible external anchor plus the two required project repositories
 *   and live demos;
 * - mailto links for well-formedness only (delivery is never tested).
 *
 * Requests are GET only, follow redirects, time out after 15 seconds and run at
 * most four at a time. There are no retries and no URL exemptions. A proven
 * missing local destination (HTTP 4xx/5xx or an absent fragment target) or an
 * external 404/410 exits nonzero. Authentication walls, rate limits, network
 * errors and server errors are reported as unverified, never as success.
 */

import { chromium, request as playwrightRequest } from '@playwright/test';

const DEFAULT_BASE_URL = 'http://127.0.0.1:4321';
const REQUEST_TIMEOUT_MS = 15_000;
const MAX_REDIRECTS = 10;
const CONCURRENCY = 4;
const REQUIRED_EXTERNAL_URLS = [
  'https://github.com/JavanMyna/myta-catalogue',
  'https://javanmyna.fyi/',
  'https://github.com/GDGoC-USM/gamefest-tetrio-2026',
  'https://gamefest-tetrio-2026.web.app/',
];

function parseBaseUrl(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`Invalid base URL: ${raw}`);
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`Base URL must use http or https: ${raw}`);
  }
  url.hash = '';
  return url;
}

function stripHash(href) {
  const url = new URL(href);
  url.hash = '';
  return url.href;
}

function fragmentId(url) {
  const raw = url.hash.slice(1);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function firstLine(error) {
  return String(error?.message ?? error).split('\n')[0];
}

async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;
  async function consume() {
    while (true) {
      const index = nextIndex++;
      if (index >= items.length) return;
      results[index] = await worker(items[index], index);
    }
  }
  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    () => consume(),
  );
  await Promise.all(workers);
  return results;
}

function collectPageData() {
  const srcsetUrls = (value) =>
    (value ?? '')
      .split(',')
      .map((candidate) => candidate.trim().split(/\s+/)[0])
      .filter(Boolean);

  const anchors = [...document.querySelectorAll('a[href]')]
    .map((anchor) => ({
      href: anchor.getAttribute('href') ?? '',
      text: (anchor.textContent ?? '').replace(/\s+/g, ' ').trim(),
    }))
    .filter((anchor) => anchor.href.trim() !== '');

  const assets = new Set();
  for (const element of document.querySelectorAll(
    'link[href], link[imagesrcset], script[src], img[src], img[srcset], source[src], source[srcset]',
  )) {
    if (element.hasAttribute('href')) assets.add(element.getAttribute('href'));
    if (element.hasAttribute('src')) assets.add(element.getAttribute('src'));
    for (const value of [
      element.getAttribute('srcset'),
      element.getAttribute('imagesrcset'),
    ]) {
      for (const url of srcsetUrls(value)) assets.add(url);
    }
  }
  for (const selector of [
    'meta[property="og:image"]',
    'meta[name="twitter:image"]',
  ]) {
    const content = document.querySelector(selector)?.getAttribute('content');
    if (content) assets.add(content);
  }

  const ids = [
    ...new Set(
      [...document.querySelectorAll('[id]')]
        .map((element) => element.id)
        .filter(Boolean),
    ),
  ];

  return {
    location: window.location.href,
    title: document.title,
    anchors,
    assets: [...assets].filter(Boolean),
    ids,
  };
}

async function fetchTarget(context, url) {
  try {
    const response = await context.get(url, {
      timeout: REQUEST_TIMEOUT_MS,
      maxRedirects: MAX_REDIRECTS,
      failOnStatusCode: false,
    });
    const status = response.status();
    const finalUrl = response.url();
    await response.dispose().catch(() => {});
    return { status, finalUrl };
  } catch (error) {
    return { error: firstLine(error) };
  }
}

function isLinkedInHost(hostname) {
  const host = hostname.toLowerCase().replace(/^www\./, '');
  return host === 'linkedin.com' || host.endsWith('.linkedin.com');
}

function classifyExternal({ status, finalUrl, error }) {
  if (error) {
    return { state: 'unverified', detail: `request failed: ${error}` };
  }
  const finalHost = (() => {
    try {
      return new URL(finalUrl).hostname;
    } catch {
      return '';
    }
  })();
  if (isLinkedInHost(finalHost)) {
    const authwall =
      /authwall|\/login|\/checkpoint|\/uas\//i.test(finalUrl) ||
      status === 999;
    if (authwall || status === 403 || status === 429) {
      return {
        state: 'unverified',
        detail: `LinkedIn sign-in wall or access restriction (HTTP ${status}); page identity not independently verified`,
      };
    }
  }
  if (status >= 200 && status < 300) {
    return { state: 'verified', detail: `HTTP ${status}` };
  }
  if (status === 404 || status === 410) {
    return { state: 'broken', detail: `HTTP ${status}` };
  }
  if ([401, 403, 407, 429].includes(status)) {
    return {
      state: 'unverified',
      detail: `HTTP ${status} (access restricted; not proven missing)`,
    };
  }
  if (status >= 500) {
    return {
      state: 'unverified',
      detail: `HTTP ${status} (server error; not proven missing)`,
    };
  }
  return {
    state: 'unverified',
    detail: `HTTP ${status} (inconclusive; not proven missing)`,
  };
}

function classifyLocal({ status, error, isAsset }) {
  if (error) {
    return {
      state: 'broken',
      detail: `local ${isAsset ? 'asset' : 'page'} request failed: ${error}`,
    };
  }
  if (status >= 200 && status < 300) {
    return { state: 'verified', detail: `HTTP ${status}` };
  }
  return { state: 'broken', detail: `HTTP ${status}` };
}

function printGroup(label, entries) {
  console.log(`\n${label} (${entries.length})`);
  if (entries.length === 0) {
    console.log('  none');
    return;
  }
  for (const entry of entries) {
    console.log(`  ${entry.state.toUpperCase().padEnd(11)} ${entry.url}`);
    console.log(`              ${entry.detail}`);
  }
}

async function main() {
  const base = parseBaseUrl(process.argv[2] ?? DEFAULT_BASE_URL);
  console.log(`Link audit: ${base.href}`);

  const browser = await chromium.launch({ headless: true });
  let requestContext;

  try {
    const page = await browser.newPage();
    let response;
    try {
      response = await page.goto(base.href, {
        waitUntil: 'load',
        timeout: 30_000,
      });
    } catch (error) {
      throw new Error(
        `Could not load ${base.href}: ${firstLine(error)}. Start the preview server first.`,
      );
    }
    if (!response || !response.ok()) {
      throw new Error(
        `Could not load ${base.href}: HTTP ${response?.status() ?? 'unknown'}`,
      );
    }

    const snapshot = await page.evaluate(collectPageData);
    console.log(`Document: ${snapshot.title || '(untitled)'}`);
    console.log(
      `Rendered anchors: ${snapshot.anchors.length}; local assets: ${snapshot.assets.length}; fragment targets: ${snapshot.ids.length}`,
    );

    requestContext = await playwrightRequest.newContext({
      timeout: REQUEST_TIMEOUT_MS,
      maxRedirects: MAX_REDIRECTS,
    });

    const pageUrl = new URL(snapshot.location);
    const idSet = new Set(snapshot.ids);
    const localPages = new Map();
    const localAssets = new Map();
    const external = new Map();
    const mailto = new Map();
    const unsupported = new Map();
    const verified = [];
    const broken = [];
    const unverified = [];

    for (const anchor of snapshot.anchors) {
      let target;
      try {
        target = new URL(anchor.href, snapshot.location);
      } catch {
        broken.push({
          url: anchor.href,
          detail: 'malformed anchor URL',
          state: 'broken',
        });
        continue;
      }

      if (target.protocol === 'mailto:') {
        if (!mailto.has(target.href)) mailto.set(target.href, anchor.text);
        continue;
      }
      if (target.protocol !== 'http:' && target.protocol !== 'https:') {
        if (!unsupported.has(target.href)) {
          unsupported.set(target.href, anchor.text);
        }
        continue;
      }

      if (target.origin === base.origin) {
        const sameDocument =
          target.pathname === pageUrl.pathname &&
          target.search === pageUrl.search;
        if (sameDocument) {
          if (target.hash && !idSet.has(fragmentId(target))) {
            broken.push({
              url: target.href,
              detail: `fragment target ${target.hash} does not exist`,
              state: 'broken',
            });
          } else {
            verified.push({
              url: target.href,
              detail: target.hash
                ? `fragment ${target.hash} exists`
                : 'current document',
              state: 'verified',
            });
          }
        } else if (!localPages.has(target.href)) {
          localPages.set(target.href, { url: target.href, text: anchor.text });
        }
      } else if (!external.has(stripHash(target.href))) {
        external.set(stripHash(target.href), {
          url: stripHash(target.href),
          text: anchor.text,
        });
      }
    }

    for (const required of REQUIRED_EXTERNAL_URLS) {
      const key = stripHash(required);
      if (!external.has(key)) external.set(key, { url: key, text: 'required project target' });
    }

    for (const raw of snapshot.assets) {
      let target;
      try {
        target = new URL(raw, snapshot.location);
      } catch {
        broken.push({ url: raw, detail: 'malformed asset URL', state: 'broken' });
        continue;
      }
      if (target.origin !== base.origin) continue;
      if (target.protocol !== 'http:' && target.protocol !== 'https:') continue;
      if (!localAssets.has(target.href)) {
        localAssets.set(target.href, { url: target.href });
      }
    }

    const localPageRequests = [...localPages.values()];
    const localAssetRequests = [...localAssets.values()];
    const externalRequests = [...external.values()];

    const localPageResults = await mapWithConcurrency(
      localPageRequests,
      CONCURRENCY,
      async (item) => ({
        ...item,
        ...classifyLocal({
          ...(await fetchTarget(requestContext, item.url)),
          isAsset: false,
        }),
      }),
    );
    const localAssetResults = await mapWithConcurrency(
      localAssetRequests,
      CONCURRENCY,
      async (item) => ({
        ...item,
        ...classifyLocal({
          ...(await fetchTarget(requestContext, item.url)),
          isAsset: true,
        }),
      }),
    );
    const externalResults = await mapWithConcurrency(
      externalRequests,
      CONCURRENCY,
      async (item) => {
        const result = await fetchTarget(requestContext, item.url);
        return {
          ...item,
          ...classifyExternal(result),
        };
      },
    );

    for (const result of [
      ...localPageResults,
      ...localAssetResults,
      ...externalResults,
    ]) {
      if (result.state === 'verified') verified.push(result);
      else if (result.state === 'broken') broken.push(result);
      else unverified.push(result);
    }

    for (const [href] of mailto) {
      if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(href)) {
        verified.push({
          url: href,
          detail: 'mailto syntax valid; delivery not tested',
          state: 'verified',
        });
      } else {
        broken.push({
          url: href,
          detail: 'malformed mailto link',
          state: 'broken',
        });
      }
    }

    for (const [href] of unsupported) {
      unverified.push({
        url: href,
        detail: 'non-HTTP scheme; not checked',
        state: 'unverified',
      });
    }

    verified.sort((a, b) => a.url.localeCompare(b.url));
    broken.sort((a, b) => a.url.localeCompare(b.url));
    unverified.sort((a, b) => a.url.localeCompare(b.url));

    printGroup('Verified', verified);
    printGroup('Broken', broken);
    printGroup('Unverified', unverified);

    console.log(
      `\nSummary: ${verified.length} verified, ${broken.length} broken, ${unverified.length} unverified.`,
    );
    if (unverified.length > 0) {
      console.log(
        'Unverified destinations are listed separately; they are not evidence that a remote page is working or missing.',
      );
    }
    if (broken.length > 0) {
      console.log('RESULT: FAIL — proven broken destinations must be fixed.');
      process.exitCode = 1;
    } else {
      console.log('RESULT: PASS — no proven broken local or external destination.');
    }
  } finally {
    await requestContext?.dispose().catch(() => {});
    await browser.close().catch(() => {});
  }
}

main().catch((error) => {
  console.error(`Link audit failed: ${error?.message ?? error}`);
  process.exitCode = 1;
});
