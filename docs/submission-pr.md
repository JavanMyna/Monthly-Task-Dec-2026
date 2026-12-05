# Prepared Submission — December 2026

**Status: prepared, not created.** No pull request has been opened against the upstream repository. Submission should wait until the HTTPS deployment requirement is met.

## Proposed pull request

**Title:** `December 2026: mynarcOS — The Builder's Workbench`

**Target:** `CS-Society-USM/Monthly-Task-Dec-2026`

**Source:** `JavanMyna/Monthly-Task-Dec-2026`, branch `feat/mynarcos-portfolio`

**Owner:** Fredricko Emmory Pinso / JavanMyna

**Source commits:**

- `4e42138` — preserve assignment and define release scopes
- `54fa24d` — initialize pinned static Astro and Tailwind foundation
- `be12a68` — six-section workspace, workbench, themes, dialogs and assets
- `afdf4c1` — 52-test suite, audits and eight selected screenshots

The branch is pushed and tracks `origin/feat/mynarcos-portfolio` through `afdf4c1`. `main` is unmerged. Only the target fork was written.

**Live deployment:** none yet. Cloudflare Pages authentication is unavailable, so no production URL is claimed.

## Official requirements checklist

| Requirement | Status | Evidence |
| --- | --- | --- |
| R1 Hero/introduction with identity, study/role and CTA | met | Hero: name, JavanMyna, USM Intelligent Computing, View Projects and Contact Me |
| R2 About and tech stack | met | Life Science → USM profile; six grouped tool categories with no ratings |
| R3 At least two projects with description, stack, repo and demo | met | MytaCatalogue and GameFest TETR.IO Showdown, both verified 200 |
| R4 GitHub, LinkedIn, email | **partial** | GitHub, `mailto:javanmyna.dev@gmail.com` verified; LinkedIn HTTP 999 independently unverified |
| R5 Public source, clean README, no placeholders/broken links | met locally | Public branch pushed; README final; link audit 44 verified / 0 broken / 1 unverified |
| R6 Optimized images | met | AVIF/WebP responsive images; 19 optimized images without EXIF/XMP/IPTC |
| R7 HTTPS live deployment | **not met** | Cloudflare authentication blocked; no Pages project or URL exists |
| R8 Pull request | prepared only | This document; no PR created |

**Submission checklist:**

- [x] Code hosted in the public `JavanMyna/Monthly-Task-Dec-2026` fork.
- [x] Clean README with introduction, screenshots, stack, commands, architecture, credits and compliance.
- [x] No Lorem ipsum or dead placeholder controls.
- [x] Images compressed/optimized; metadata stripped.
- [x] No proven broken links; one social target explicitly unverified.
- [ ] Live deployment URL accessible over HTTPS — **blocked**.

Because R7 is unmet, this is a prepared submission, not a completed one.

## Projects

| Project | Repository | Live demo | Stack |
| --- | --- | --- | --- |
| MytaCatalogue | https://github.com/JavanMyna/myta-catalogue | https://javanmyna.fyi/ | HTML, CSS, JavaScript, Supabase, PostgreSQL, GitHub Pages |
| GameFest TETR.IO Showdown | https://github.com/GDGoC-USM/gamefest-tetrio-2026 | https://gamefest-tetrio-2026.web.app/ | HTML, CSS, JavaScript, Firebase Auth, Cloud Firestore, Firebase Hosting |

GameFest is a team project; the portfolio credits the team and claims only JavanMyna-authored work. Its repository has no LICENSE file, so its hero is used as an attributed editorial preview only.

## Verification results

- `npm ci` passed.
- `npm run check`: 35 files, 0 errors, 0 warnings, 0 hints.
- `npm run build`: 1 static page.
- Four Playwright specs: **52 passed** in 1.0m.
- Link audit: **44 verified, 0 broken, 1 unverified** (LinkedIn HTTP 999).
- Lighthouse 13.7 / Chrome 159 mobile: performance **93**, accessibility **100**, best practices **100**, SEO **100**; LCP 0.8s, CLS 0.002, TBT 310ms, 169 KiB / 9 requests.
- Assets: social 1200×630 metadata-clean; workbench SVG 26,408 B; application JS 1,438 B gzip.
- Full 12-case viewport/theme matrix inspected; no horizontal overflow, clipping or obstruction.

Artifacts: `artifacts/lighthouse/lighthouse-2026-12-05T15-13-40-951Z.report.{json,html}` (ignored), `artifacts/screenshots/` (ignored).

## Screenshots

- `docs/screenshots/desktop-dark-1440.png`
- `docs/screenshots/desktop-light-1440.png`
- `docs/screenshots/mobile-dark-390.png`
- `docs/screenshots/mobile-light-390.png`
- `docs/screenshots/inspector-open-dark.png`
- `docs/screenshots/workbench-focus-dark.png`
- `docs/screenshots/hero-desktop-dark.png`
- `docs/screenshots/hero-mobile-light.png`

## Outstanding blockers

1. **Cloudflare Pages authentication (R7).** Wrangler 4.130.0 is signed out; an available browser redirected to `https://dash.cloudflare.com/login`; no authorized user-session relay exists. No login was attempted and no deployment was created.
2. **LinkedIn (R4).** The owner-supplied URL returned HTTP 999, an auth/anti-bot response. It is not independently verified.
3. **GameFest preview permission.** The repository has no LICENSE file; the hero is an attributed editorial preview only.

## Exact Pages deployment runbook

1. Confirm `origin/feat/mynarcos-portfolio` is at `afdf4c1` or later; do not merge `main`.
2. Cloudflare dashboard → **Workers & Pages** → **Create application** → **Continue to Pages** → **Import existing Git repository**.
3. GitHub → authorize **only** `JavanMyna/Monthly-Task-Dec-2026`.
4. Project name **`mynarcos-workbench`**; if unavailable use **`javanmyna-mynarcos-workbench`** and record the assigned hostname.
5. Settings:
   - Production branch: `feat/mynarcos-portfolio`
   - Framework preset: Astro
   - Root directory: repository root
   - Build command: `npm run build`
   - Output directory: `dist`
   - Build system: v3
   - Environment: `NODE_VERSION=26.13.0`
6. Deploy; no adapter/functions/Worker is needed.
7. Inspect the assigned HTTPS URL on desktop and mobile: navigation, both themes, both projects, inspector, repo/demo/contact links.
8. Set `PUBLIC_SITE_URL` to the confirmed HTTPS origin, rebuild, and verify canonical/absolute OG URLs resolve there.
9. Record project name, hostname, build/deployment IDs, commit SHA and observed checks.
10. Keep the production branch on `feat/mynarcos-portfolio` until the owner chooses to merge.

If authentication remains unavailable, leave R7 open and do not substitute a temporary account, Direct Upload, a different host, or a local preview.

## Suggested PR body

> Adds **mynarcOS — The Builder's Workbench**, a static Astro portfolio for Fredricko Emmory Pinso / JavanMyna. The six-section workspace includes an original interactive SVG workbench, synchronized persistent light/dark themes, accessible native project inspectors, a factual biography and a source-backed timeline. Two projects are featured with public repositories and live demos: MytaCatalogue and the team-built GameFest TETR.IO Showdown.
>
> Locally verified: static build, 52 Playwright tests, axe checks, link audit and a mobile Lighthouse run. The feature branch is public. HTTPS deployment is blocked on Cloudflare authentication, so no production URL is claimed. The owner-supplied LinkedIn URL remains independently unverified.
>
> Not included: contact backend, analytics, client frameworks, private or unverified projects.

## Prioritized second-iteration refinements

1. **Authenticate, deploy and prove HTTPS**; set the production origin and verify metadata. This is required for R7 and submission.
2. **Resolve LinkedIn verification** with a publicly reachable profile URL.
3. **Secure GameFest preview permission** or replace the screenshot with the original SVG bracket illustration.
4. **Add CI** for check/build/Playwright/axe on the feature branch.
5. **Reduce TBT (310ms)** only if profiling shows a safe, measurable improvement.
6. **Post-deployment audit**: canonical/OG URLs, social preview rendering, link audit against the Pages URL.

## Constraints respected

No upstream PR; no force push; `main` unmerged; no writes to reference repositories; no GitHub Issues enabled (0 created/closed); no credentials exposed; no contact form, backend, analytics or live-account mutation.
