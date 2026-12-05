#!/usr/bin/env node
/**
 * Audit the single production page with Lighthouse.
 *
 * Usage: node scripts/audit-performance.mjs [base-url]
 *   base-url defaults to http://127.0.0.1:4321
 *
 * The script resolves the Chromium binary installed for Playwright, exposes it
 * to Lighthouse as CHROME_PATH, and spawns the installed Lighthouse CLI in its
 * default mobile configuration. It writes the full HTML and JSON reports under
 * artifacts/lighthouse/ (ignored by Git), then prints the recorded environment,
 * category scores, core metrics and resource transfer figures.
 *
 * Exit status is nonzero when the audit cannot run, an artifact is missing, or
 * the recorded LCP/CLS miss the plan targets (<= 2500 ms and <= 0.1). Scores are
 * lab measurements for this machine, never field data.
 */

import { spawn } from 'node:child_process';
import { access, mkdir, readFile, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { chromium } from '@playwright/test';

const require = createRequire(import.meta.url);
const DEFAULT_BASE_URL = 'http://127.0.0.1:4321';
const LCP_TARGET_MS = 2500;
const CLS_TARGET = 0.1;
const PROCESS_TIMEOUT_MS = 300_000;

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

function formatBytes(bytes) {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes)) return 'unknown';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}

function formatScore(score) {
  return typeof score === 'number' ? String(Math.round(score * 100)) : 'not scored';
}

function metric(audits, id) {
  const audit = audits?.[id];
  if (!audit) return { value: undefined, display: 'not measured' };
  return {
    value: typeof audit.numericValue === 'number' ? audit.numericValue : undefined,
    display: audit.displayValue ?? 'not measured',
  };
}

function runLighthouse(args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, {
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGTERM');
      reject(new Error(`Lighthouse exceeded ${PROCESS_TIMEOUT_MS / 1000}s`));
    }, PROCESS_TIMEOUT_MS);

    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr });
    });
  });
}

async function artifactPath(candidate) {
  try {
    const info = await stat(candidate);
    return info.isFile() ? candidate : undefined;
  } catch {
    return undefined;
  }
}

async function main() {
  const target = parseBaseUrl(process.argv[2] ?? DEFAULT_BASE_URL);
  const artifactsDir = path.resolve('artifacts', 'lighthouse');
  await mkdir(artifactsDir, { recursive: true });

  const chromePath = chromium.executablePath();
  try {
    await access(chromePath);
  } catch {
    throw new Error(
      `Playwright Chromium not found at ${chromePath}. Run: npx playwright install chromium`,
    );
  }

  const lighthouseCli = require.resolve('lighthouse/cli/index.js');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const reportBase = path.join(artifactsDir, `lighthouse-${stamp}`);
  const chromeFlags = [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
  ].join(' ');

  console.log(`Lighthouse audit: ${target.href}`);
  console.log(`Chromium (CHROME_PATH): ${chromePath}`);

  const { code, stdout, stderr } = await runLighthouse(
    [
      lighthouseCli,
      target.href,
      '--output=json',
      '--output=html',
      `--output-path=${reportBase}`,
      '--only-categories=performance,accessibility,best-practices,seo',
      `--chrome-flags=${chromeFlags}`,
      '--quiet',
    ],
    { ...process.env, CHROME_PATH: chromePath },
  );

  if (stdout.trim()) console.log(stdout.trim());
  if (stderr.trim()) console.error(stderr.trim());
  if (code !== 0) {
    throw new Error(`Lighthouse exited with code ${code}`);
  }

  const jsonPath = await artifactPath(`${reportBase}.report.json`);
  const htmlPath = await artifactPath(`${reportBase}.report.html`);
  if (!jsonPath) {
    throw new Error(
      `Lighthouse JSON report was not written next to ${reportBase}`,
    );
  }
  if (!htmlPath) {
    console.warn(`Warning: Lighthouse HTML report was not written next to ${reportBase}`);
  }

  const lhr = JSON.parse(await readFile(jsonPath, 'utf8'));
  const audits = lhr.audits ?? {};
  const env = lhr.environment ?? {};
  const settings = lhr.configSettings ?? {};
  const userAgent = env.hostUserAgent ?? env.networkUserAgent ?? 'unknown';
  const chromeVersion = userAgent.match(/Chrome\/[\d.]+/)?.[0] ?? 'unknown';

  console.log('\nEnvironment');
  console.log(`  Lighthouse: ${lhr.lighthouseVersion ?? 'unknown'}`);
  console.log(`  Chrome: ${chromeVersion}`);
  console.log(`  Requested URL: ${lhr.requestedUrl ?? target.href}`);
  console.log(`  Final URL: ${lhr.finalUrl ?? 'unknown'}`);
  console.log(
    `  Form factor: ${settings.formFactor ?? 'unknown'}; throttling: ${settings.throttlingMethod ?? 'unknown'}`,
  );
  if (settings.screenEmulation) {
    const screen = settings.screenEmulation;
    console.log(
      `  Screen emulation: ${screen.width ?? '?'}x${screen.height ?? '?'} @ ${screen.deviceScaleFactor ?? '?'}x`,
    );
  }
  if (settings.throttling) {
    const network = settings.throttling;
    console.log(
      `  Throttling: rtt ${network.rttMs ?? '?'} ms, ${network.throughputKbps ?? '?'} kbps, CPU ${network.cpuSlowdownMultiplier ?? '?'}x`,
    );
  }
  console.log(`  Fetch time: ${lhr.fetchTime ?? 'unknown'}`);

  console.log('\nScores');
  for (const [key, category] of Object.entries(lhr.categories ?? {})) {
    console.log(`  ${(category.title ?? key).padEnd(16)} ${formatScore(category.score)}`);
  }

  const fcp = metric(audits, 'first-contentful-paint');
  const lcp = metric(audits, 'largest-contentful-paint');
  const tbt = metric(audits, 'total-blocking-time');
  const cls = metric(audits, 'cumulative-layout-shift');
  const speedIndex = metric(audits, 'speed-index');
  const totalBytes = metric(audits, 'total-byte-weight');

  console.log('\nMetrics');
  console.log(`  FCP: ${fcp.display}`);
  console.log(`  LCP: ${lcp.display}`);
  console.log(`  TBT: ${tbt.display}`);
  console.log(`  CLS: ${cls.display}`);
  console.log(`  Speed Index: ${speedIndex.display}`);
  console.log(`  Total transferred: ${totalBytes.display} (${formatBytes(totalBytes.value)})`);

  const resourceSummary = audits['resource-summary']?.details?.items ?? [];
  const networkRequests = audits['network-requests']?.details?.items ?? [];
  console.log('\nResources');
  console.log(`  Network requests: ${networkRequests.length}`);
  for (const item of resourceSummary) {
    console.log(
      `  ${String(item.resourceType ?? 'unknown').padEnd(14)} ${String(item.requestCount ?? 0).padStart(3)} requests  ${formatBytes(item.transferSize)}`,
    );
  }
  const scriptBytes = resourceSummary
    .filter((item) => item.resourceType === 'script')
    .reduce((sum, item) => sum + (item.transferSize ?? 0), 0);
  console.log(`  JavaScript transfer: ${formatBytes(scriptBytes)}`);

  const lcpPass = typeof lcp.value === 'number' && lcp.value <= LCP_TARGET_MS;
  const clsPass = typeof cls.value === 'number' && cls.value <= CLS_TARGET;
  console.log('\nTargets');
  console.log(
    `  LCP <= ${LCP_TARGET_MS} ms: ${lcpPass ? 'PASS' : 'FAIL'} (${lcp.display})`,
  );
  console.log(
    `  CLS <= ${CLS_TARGET}: ${clsPass ? 'PASS' : 'FAIL'} (${cls.display})`,
  );

  console.log('\nArtifacts');
  console.log(`  JSON: ${jsonPath}`);
  if (htmlPath) console.log(`  HTML: ${htmlPath}`);

  if (!lcpPass || !clsPass) {
    console.log('RESULT: FAIL — recorded lab metrics miss the plan targets.');
    process.exitCode = 1;
  } else {
    console.log('RESULT: PASS — recorded lab metrics meet the plan targets.');
  }
}

main().catch((error) => {
  console.error(`Performance audit failed: ${error?.message ?? error}`);
  process.exitCode = 1;
});
