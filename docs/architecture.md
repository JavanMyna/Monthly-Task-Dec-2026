# mynarcOS — Architecture

Status: **implemented and locally verified 2026-12-05; not deployed.** The structure below matches branch `feat/mynarcos-portfolio` through commit `afdf4c1`. The only unmet architecture dependency is Cloudflare Pages authentication, so no production URL exists.

## 1. Summary

mynarcOS is a static, single-page Astro site. All content is build-time local data; there is no runtime CMS, GitHub API call, database, authentication, analytics or contact backend. The only client JavaScript is small, purpose-specific modules (theme, clock, navigation, project inspectors). The creative centerpiece is an inline editable SVG scene with native HTML controls.

- Output: `output: 'static'`, `dist/`
- Rendering: Astro components (server-rendered HTML)
- Styling: Tailwind CSS 4 via `@tailwindcss/vite` plus authored CSS tokens
- Language: TypeScript (strict) for data and scripts; `.astro` components
- Hosting: Cloudflare Pages, Git integration, Node 26.13.0
- No adapter, no functions, no Worker

## 2. Pinned toolchain

Node `26.13.0` (`.node-version`), npm 11.20.0. Exact dependencies, installed without `--force`/`--legacy-peer-deps`:

Runtime/build:

- `astro@7.4.14`
- `tailwindcss@4.3.5`
- `@tailwindcss/vite@4.3.5`
- `@lucide/astro@1.88.0`
- `@fontsource-variable/space-grotesk@5.3.0`
- `@fontsource-variable/inter@5.3.0`
- `@fontsource-variable/jetbrains-mono@5.3.0`
- `@fontsource/press-start-2p@5.3.0`

Development:

- `@astrojs/check@0.9.12`
- `typescript@6.0.3` (deliberately **not** TypeScript 7: `@astrojs/check@0.9.12` declares TS 5/6 peers)
- `@playwright/test@1.65.2`
- `@axe-core/playwright@4.14.1`
- `lighthouse@13.7.0`
- `sharp@0.35.6`

Astro 7 uses Vite 8, which the Tailwind 4.3 Vite plugin supports. `lucide-astro` is deprecated; use `@lucide/astro`. Astro requires Node ≥22.23.4.

## 3. Root files

| Path | Purpose |
| --- | --- |
| `package.json` | `name: mynarcos-workbench`, `version: 1.0.0`, `private: true`, `type: module`, scripts |
| `package-lock.json` | npm lockfile |
| `astro.config.mjs` | static output, Tailwind Vite plugin, optional `site` from `PUBLIC_SITE_URL` |
| `tsconfig.json` | extends `astro/tsconfigs/strict` |
| `.node-version` | `26.13.0` |
| `.gitignore` | deps, `.astro`, `dist`, `.env*`, Wrangler state, Playwright/audit output |
| `playwright.config.ts` | Chromium, base URL `http://127.0.0.1:4321`, preview webServer |
| `README.md` | project README |

npm scripts:

```json
{
  "dev": "astro dev",
  "check": "astro check",
  "build": "astro build",
  "preview": "astro preview",
  "test": "playwright test",
  "test:links": "node scripts/check-links.mjs",
  "test:perf": "node scripts/audit-performance.mjs"
}
```

Both audit scripts accept an optional base URL positional argument, default `http://127.0.0.1:4321`.

## 4. Source structure

```text
src/
  assets/
    workbench.svg
    social-card.svg
    projects/
      myta-concept.png
      gamefest-hero.png
  components/
    layout/
      SystemBar.astro
      Navigation.astro
      StatusBar.astro
    ui/
      SectionHeading.astro
      ThemeToggle.astro
      ProjectCard.astro
      ProjectInspector.astro
    sections/
      Hero.astro
      Profile.astro
      SelectedBuilds.astro
      Toolbox.astro
      Changelog.astro
      Connect.astro
    workbench/
      Workbench.astro
  data/
    profile.ts
    projects.ts
    skills.ts
    timeline.ts
    navigation.ts
  layouts/
    WorkspaceLayout.astro
  pages/
    index.astro
  scripts/
    theme-bootstrap.js
    theme.ts
    clock.ts
    navigation.ts
    project-inspector.ts
  styles/
    global.css
public/
  favicon.svg
  assets/
    social-card.png
scripts/
  check-links.mjs
  audit-performance.mjs
tests/
  e2e/
    navigation.spec.ts
    theme.spec.ts
    projects.spec.ts
    responsive-accessibility.spec.ts
docs/
  asset-licenses/
    myta-catalogue.txt
    gamefest-hero.txt
    inter.txt
    space-grotesk.txt
    jetbrains-mono.txt
    press-start-2p.txt
  screenshots/
```

## 5. Data contracts

Build-time imports only. Types:

```ts
export type SectionId = 'home' | 'profile' | 'projects' | 'toolbox' | 'changelog' | 'connect';

export interface NavigationItem { id: SectionId; label: string; path: string }

export interface Project {
  id: string; name: string; period: string; role: string; status: string;
  description: string; purpose: string; contributions: readonly string[];
  implementation: readonly string[]; technologies: readonly string[];
  repositoryUrl: string; liveUrl: string; preview: ImageMetadata;
  previewAlt: string; previewCaption: string; sources: readonly string[];
}

export interface SkillGroup { title: string; description: string; items: readonly string[] }

export interface TimelineEntry {
  dateLabel: string; version: string; title: string; description: string; sourceUrl: string;
}
```

`ImageMetadata` comes from Astro. `profile.ts` holds identity, intro/about, education, experience, award, involvement and contact hrefs; other content stays in its own focused module. `navigation.ts` exports `readonly NavigationItem[]` with the six exact IDs/paths. No compatibility shims or obsolete résumé layout.

## 6. Composition

`src/pages/index.astro` composes, in order: `Hero`, `Profile`, `SelectedBuilds`, `Toolbox`, `Changelog`, `Connect` inside `WorkspaceLayout`, with stable IDs `home`, `profile`, `projects`, `toolbox`, `changelog`, `connect`. All essential content is in initial HTML.

`WorkspaceLayout.astro` owns document head, metadata, inline theme bootstrap, `SystemBar`, `Navigation`, `main#main-content`, `StatusBar`, and global script initialization.

## 7. Theme architecture

1. `theme-bootstrap.js` is imported as raw text (`?raw`) into a synchronous inline `<head>` script **before** CSS/body paint. It reads `mynarcos-theme`, validates `light`/`dark`, resolves OS preference otherwise, and sets `data-theme`, `data-theme-source`, `color-scheme`. Storage failures are caught.
2. `theme.ts` exports `Theme`, `setTheme(theme, persist = true)`, `initThemeControls()`; reads the bootstrap-set root rather than defining another default; handles delegation, cross-tab `storage`/`storage.clear()`, OS changes while source is `system`, and in-memory fallback when storage throws.
3. CSS supports `prefers-color-scheme` when no root attribute exists (JS disabled).
4. Lamp and conventional toggle share `[data-theme-toggle]` behavior and synchronized `aria-pressed`.
5. No View Transitions/client router; no duplicate listeners.

## 8. Workbench and dialog interaction

- `Workbench.astro` inlines `workbench.svg`, reserves its aspect ratio, and places five absolutely positioned percentage-based native controls over named SVG groups.
- Highlight coupling uses CSS `:has()` on the workbench root, not a script.
- `project-inspector.ts` uses native `<dialog>` (`showModal`, Escape, focus trap) with scroll-lock and exact trigger restoration; closes only on outside-rectangle backdrop clicks.
- Reduced motion disables transforms/smooth scrolling/transitions.
- With JS disabled: scene stays an illustration; inspect/theme-only controls remain hidden; anchors and external links remain usable.

## 9. Assets and metadata

- Project previews imported through `astro:assets` `<Picture>`: AVIF/WebP plus fallback, widths 480/800/1200, explicit dimensions, accurate alt, lazy loading; `object-fit: contain` where cropping hides information.
- Hero is inline SVG, not a bitmap/base64 payload.
- Build pipeline strips image metadata; no private EXIF/GPS committed.
- Original `public/favicon.svg`; original social SVG converted once by Sharp to `public/assets/social-card.png`.
- `PUBLIC_SITE_URL` is optional; when absent, omit canonical and absolute OG URLs rather than inventing a hostname. When set to a confirmed HTTPS origin, Astro `site`, canonical and absolute social URLs point there.
- No analytics/embeds.

## 10. Verification scripts

- `scripts/check-links.mjs`: audits rendered anchors/local assets, visible external hrefs, the two repos and demos. Bounded GET (15s timeout, ≤4 concurrent, redirects followed), no SMTP/auth/mutations. Classifies **verified / broken / unverified**; LinkedIn authwall/403/429 is unverified; exits nonzero only for proven broken local/external destinations; always prints unverifiable destinations.
- `scripts/audit-performance.mjs`: single local production-page Lighthouse run using installed Playwright Chromium via `CHROME_PATH`, categories performance/accessibility/best-practices/SEO, HTML/JSON artifacts, records actual environment and metrics (LCP ≤2.5s, CLS ≤0.1 targets under recorded profile).
- Playwright runs against already-built output via `npm run preview -- --host 127.0.0.1 --port 4321`; tests do not rebuild per case.

## 11. Cloudflare Pages deployment runbook (exact)

Current account state: Wrangler `4.130.0` is **signed out**; `wrangler whoami` reports no user. An available browser was redirected to `https://dash.cloudflare.com/login`; no authorized user-session relay is available. No login was attempted, and **no Pages project, hostname or deployment ID exists**. Use **Git integration**, not Direct Upload. Do not create temporary accounts, switch to Workers, touch `javanmyna.fyi` DNS, Safe2Save, Jess or any existing project.

1. The feature branch is pushed: `origin/feat/mynarcos-portfolio` tracks through `afdf4c1`. Do not merge `main`.
2. Cloudflare dashboard → **Workers & Pages** → **Create application** → **Continue to Pages** → **Import existing Git repository**.
3. GitHub → authorize **only** `JavanMyna/Monthly-Task-Dec-2026`.
4. Project name: **`mynarcos-workbench`**; if unavailable use **`javanmyna-mynarcos-workbench`** and record the actual assigned hostname.
5. Build configuration:
   - Production branch: **`feat/mynarcos-portfolio`**
   - Framework preset: **Astro**
   - Root directory: repository root
   - Build command: **`npm run build`**
   - Build output directory: **`dist`**
   - Build system: **v3**
   - Environment variable: **`NODE_VERSION=26.13.0`** (also pinned in `.node-version`)
6. Deploy. No adapter/functions/Worker is needed.
7. Inspect the actual assigned HTTPS URL: desktop and mobile, navigation, both themes, both project cards and an inspector, repo/demo/contact links.
8. Only after the real origin is confirmed, set `PUBLIC_SITE_URL` to that HTTPS origin, trigger the next Pages build, and verify canonical/absolute OG URLs resolve to it, never localhost/example text.
9. Record project name, hostname, build/deployment identifiers, commit SHA and observed checks.
10. Do not change the production branch to `main` until the owner chooses to merge.

If login/authorization cannot be completed: stop only deployment work, leave F13 open, and document the outstanding account step. Never expose tokens, deploy from a temporary account, or present a local preview as deployed.

## 12. Known constraints and risks

- Cloudflare auth unavailable → R7/F13 blocked until owner authorization.
- LinkedIn contents not independently inspectable → R4 partially unverified, documented.
- GameFest repository has no LICENSE file (HTTP 404) → attributed editorial screenshot only, no source/asset import.
- Pinned package versions may drift; substitute the newest stable compatible version in the same major, keep TypeScript within checker-declared peers, document exact resolved versions, never bypass peer errors.
- Static host: no server-side contact form, no uptime/backend claims.

## 13. Status

Implementation and local verification are complete: `npm ci`, `npm run check` (35 files, 0 diagnostics), `npm run build` (1 static page) and 52 Playwright tests passed on the final application commits `be12a68`/`afdf4c1`; the feature branch is pushed. Deployment remains blocked at Cloudflare authentication, so no production URL exists. Deviations and residual limits are recorded in `findings.md` and `docs/testing.md`.
