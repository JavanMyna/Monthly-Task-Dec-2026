# mynarcOS — Testing

Status: **final application verification observed 2026-12-05.** Results below are the final verification against application commits `be12a68`/`afdf4c1` after docs `4e42138` and foundation `54fa24d`; no application edits since. The feature branch was pushed and tracks `origin/feat/mynarcos-portfolio` through `afdf4c1`. Deployment proof remains absent because Cloudflare authentication is blocked.

## 1. Environment

| Item | Recorded value |
| --- | --- |
| OS | Windows 10.0.26300 x64 |
| Node | 26.13.0 |
| npm | 11.20.0 |
| Playwright browser | Chromium 159 (Playwright 1.65.2) |
| Manual visual browser | Google Chrome 158.0.8127.89 |
| Preview URL | `http://127.0.0.1:4321` |
| Lighthouse | 13.7.0 |
| Fixed clock instant | `2026-12-05T04:34:00Z` → `12:34` `Asia/Kuala_Lumpur` |

The Playwright/Chromium and manually inspected Chrome versions differ (159 vs 158.0.8127.89). This is recorded as a limitation: automated results come from Chromium 159; the selected visual proof comes from Chrome 158.0.8127.89.

## 2. Final commands and results

| Check | Command | Observed result |
| --- | --- | --- |
| Install | `npm ci` | passed |
| Type/diagnostics | `npm run check` | 35 files, **0 errors, 0 warnings, 0 hints** |
| Build | `npm run build` | **1 static page**, successful |
| E2E | `CI= npm test -- --workers=4 --retries=0 tests/e2e/navigation.spec.ts tests/e2e/theme.spec.ts tests/e2e/projects.spec.ts tests/e2e/responsive-accessibility.spec.ts` | **52 passed**, 1.0m |
| Links | `npm run test:links -- http://127.0.0.1:4321` | **44 verified, 0 broken, 1 unverified** (LinkedIn, HTTP 999) |
| Performance | `npm run test:perf -- http://127.0.0.1:4321` | Lighthouse 93/100/100/100; LCP 0.8s; CLS 0.002 |
| Images/metadata | asset audit | 19 optimized images, no EXIF/XMP/IPTC; social 1200×630 clean |
| Visual matrix | 12 viewport/theme cases | inspected; no horizontal overflow, clipping or obstruction |

The four Playwright specs cover the required cases plus review regressions: all five workbench objects by touch and keyboard, both-theme mobile menu and dialog axe checks, persisted preference against the opposite OS scheme before paint, no-JS resize behavior, and static SVG perspective under reduced motion.

Independent review closure: two independent reviewers confirmed all eight findings were addressed, with no new scoped issues. Contrast was verified by calculation against the exact palettes and every surface; results are in §8.

## 3. Playwright coverage as recorded

- **Navigation:** direct `/#projects` landing below the sticky bar; six native links and both hero CTAs; Back to the previous hash; one active item and status path without history pushes; 390px keyboard mobile menu; skip link; no-JS content and hidden JS-only controls; fixed-instant clock.
- **Workbench:** laptop/notebook/toolbox/envelope → matching hash; lamp → opposite theme with synchronized controls; hover/focus label/highlight; no off-target overlap or sub-44px control at required viewports.
- **Theme:** light/dark first paint from OS; synchronized root, `aria-pressed` and SVG lighting; persisted override across reload; invalid stored value; throwing `SecurityError`; system changes until manual choice; second-tab sync/removal; reduced motion.
- **Projects:** both cards' description/stack/role/status and independent hrefs; dialog open/close via keyboard, Escape, close button and outside-rectangle backdrop; focus restore; inside content/padding clicks do not close; 360px scrolling and closure.
- **Responsive/accessibility:** widths 360, 390, 768, 1024, 1440, 1920 (height 900; 844 phone) in both themes; overflow, wrapping name, CTA visibility, hotspot boxes, fixed bars; axe WCAG 2.0/2.1/2.2 A/AA on both themes, open mobile nav and open inspector.

## 4. Defects found and fixed

All were found during the first execution pass and fixed at root cause before the final run; the final commands above were run after those fixes.

1. **Initial browser run timed out at 180s.** Resolved after fixing the real defects below and the test-harness issues in §5.
2. **Active navigation wrong on desktop.** Duplicate vertical offset: `html` `scroll-padding` and section `scroll-margin` both applied. Fixed by removing the duplicate padding.
3. **Native dialog off-center in Chrome.** Tailwind's preflight `margin: 0` overrode the UA dialog centering. Fixed with `margin: auto`.
4. **No-JS wide resize left a closed mobile menu unreachable.** The `<summary>` was hidden while CSS hid the closed `<details>`. Fixed so the summary remains operable when a closed `<details>` exists at wide widths.
5. **Reduced motion erased the static workbench perspective.** A universal `transform: none !important` removed static SVG rotations. Fixed by restricting transform removal to scene hover CSS only.

## 5. Test-harness corrections (not product behavior)

- Replaced an ambiguous CTA locator.
- Fixed first-frame root instrumentation that could read `null`.
- Normalized hexadecimal color case in assertions.
- Froze the clock test instant deterministically.
- Permitted native browser-chrome focus while asserting the dialog is `:modal`: with `document.hasFocus() === false`, Tab may enter browser UI, while page controls behind remain inert. The test asserts background page controls are not focusable, not that focus can never leave the page into browser chrome.

## 6. Visual evidence

- Full 12-case viewport/theme matrix: `artifacts/screenshots/` (ignored artifact).
- Retained genuine captures in `docs/screenshots/`:
  - `desktop-dark-1440.png`, `desktop-light-1440.png`
  - `mobile-dark-390.png`, `mobile-light-390.png`
  - `inspector-open-dark.png`
  - `workbench-focus-dark.png`
  - `hero-desktop-dark.png`, `hero-mobile-light.png`
- Visual inspection covered the selected complete pages, inspector and scene, plus both full 12-case sheets. No horizontal overflow, clipping or obstruction remained at the final state.
- Obsolete preview mocks were removed. The final matrix/audit artifacts and the eight real release captures were retained.

## 7. Link audit detail

- **44 verified**, **0 broken**, **1 unverified**.
- Unverified: LinkedIn `https://www.linkedin.com/in/fredricko-emmory-pinso-49b481449/` returned **HTTP 999**, an auth/anti-bot response. It is owner-supplied and independently unverified; it is not reported as broken or as a confirmed profile.
- Both project repositories and both demos returned HTTP 200; a separate browser check also rendered both demos in Chrome 158. Email was checked as a well-formed `mailto:` only; delivery was not tested.

## 8. Lighthouse detail

Artifact: `artifacts/lighthouse/lighthouse-2026-12-05T15-13-40-951Z.report.{json,html}` (ignored).

| Field | Value |
| --- | --- |
| Lighthouse / Chrome | 13.7.0 / Chrome 159 |
| Emulation | Mobile 412×823, DPR 1.75, simulated 150 ms RTT, 1638.4 kbps, CPU 4× |
| Performance | **93** |
| Accessibility | **100** |
| Best practices | **100** |
| SEO | **100** |
| LCP | **0.8 s** |
| FCP | **0.8 s** |
| TBT | **310 ms** |
| CLS | **0.002** |
| Speed Index | **1.0 s** |
| Transfer | **169 KiB, 9 requests** (4 fonts 121.8 KiB; images 25.9 KiB; inline/app JS included in document figures) |

Targets LCP ≤2.5s and CLS ≤0.1 are met under the recorded mobile lab profile. These are lab measurements for this machine, not field data or lab/field equivalence.

### Contrast verification

Calculated WCAG contrast ratios for the exact token pairs against each background (background, secondary, raised surface). Values are the minimum across those surfaces.

| Scheme | Pair | Minimum ratio | Requirement |
| --- | --- | --- | --- |
| Dark | Primary text `#F7EEE5` | **14.84** | ≥4.5 text |
| Dark | Muted text `#B9A2A1` | **7.08** | ≥4.5 text |
| Dark | Accent/focus `#F07570` | **6.06** | ≥4.5 text |
| Dark | Functional interactive border `#A4777B` | **4.46** | ≥3 non-text |
| Dark | CTA text `#FFF7ED` on filled red `#D11A1A` | **5.11** | ≥4.5 text |
| Light | Primary text `#292326` | **12.27** | ≥4.5 text |
| Light | Muted text `#685A59` | **5.23** | ≥4.5 text |
| Light | Accent/focus `#7F1E23` | **7.91** | ≥4.5 text |
| Light | Functional interactive border `#8A7169` | **3.60** | ≥3 non-text |
| Light | CTA text `#FFF7ED` on filled red `#9F252B` | **7.13** | ≥4.5 text |

All text pairs meet 4.5:1 and functional borders meet 3:1. No accessibility claim is made for decorative borders, which carry no control affordance.

## 9. Asset and metadata detail

- **19 optimized images** checked: no EXIF, XMP or IPTC metadata.
- Project PNGs: MytaCatalogue **1627×1196** (eXIf removed), GameFest **1200×513** (exact crop).
- Social image `public/assets/social-card.png`: **1200×630**, clean metadata.
- `src/assets/workbench.svg`: **26,408 bytes** (≤60 KiB target).
- Application JavaScript including bootstrap and module: **1,438 bytes gzip**.
- No canonical URL is emitted because `PUBLIC_SITE_URL` is unset; this is correct with no confirmed origin. OG/social metadata uses no invented absolute host.

## 10. External and deployment status

- Both GitHub repositories public (200). Both demos returned 200 and rendered their expected public interfaces in Chrome 158.
- Email is sourced `mailto:` only.
- LinkedIn remains independently unverified (HTTP 999) — F7 stays partial.
- No deployment: Wrangler `whoami` is signed out; the owner's dashboard redirected to `https://dash.cloudflare.com/login`; no authorized relay endpoint exists. No login was attempted and no Pages project was created. F13 remains blocked and counts zero.

## 11. Residual limits

- The dialog focus loop may enter browser chrome when the document itself lacks focus; background page controls remain inert. This is native `<dialog>` behavior, not a page-control leak.
- Automated axe is not a WCAG certification; manual keyboard, hover/focus, touch and palette inspection was also recorded.
- Playwright Chromium 159 vs manual Chrome 158.0.8127.89.
- No HTTPS deployment proof exists; local verification is not deployment proof.

## 12. Unauthorized tests

No live account/login, form submission, Firestore/Supabase write, tournament operation or contact-email delivery test was performed. External demos were inspected only as unauthenticated visitors.

## v1.1 Visual Polish

Verified 2026-12-06 against the final application tree, shipped through `4a85fbff5e5790fc0c821131bb4e765db000ea1e`. Earlier measurements and deployment limitations above are historical; this appendix is the current polish evidence. Package and footer version remain `1.0.0` / `v1.0.0`.

### Environment and commands

Windows 10.0.26300 x64; Node 26.13.0; npm 11.20.0; Playwright 1.65.2 / Chromium 159; Lighthouse 13.7.0 / Chrome 159. The separate visual browser reports Chrome 158. Automated retained screenshots use Chromium 159.

The inherited read-only `dist/` server on 4321 was identified by its command line and left intact. Baseline capture and final supervised Astro preview used the free owned port **4322**. Browser specs reused 4321 after the final build; the server reads current files from disk. The inherited `CI` value initially prevented server reuse; `CI=` was supplied explicitly for the successful local browser run. No hosting, dependency or test configuration was changed.

| Check after the last application edit | Observed result |
| --- | --- |
| `npm run check` | success; 43 files, 0 errors, 0 warnings, 183 hints confined to ignored generated Playwright trace bundles |
| `npm run build` | success; 1 static page, 19 optimized image variants |
| `CI= npm test -- --workers=4 --retries=0` | **67 passed**, 1.2m; all four specs, six widths × two themes, axe, no-JS, dialogs, theme persistence, keyboard/touch and new polish regressions |
| `npm run test:links -- http://127.0.0.1:4322` | **44 verified, 0 broken, 1 unverified** |
| `npm run test:perf -- http://127.0.0.1:4322` | **96/100/100/100**, LCP **0.8s**, CLS **0.001**; targets pass |
| `rg -n '—\|&mdash;\|&#8212;\|&#x2014;' src README.md` | no matches, expected exit 1 |
| Additional LED theme-switch script | 390/1440px × normal/reduced motion: initial dark and dark/light/dark switches retain radial fill, shadow, correct rim and zero element/pseudo-element animations |
| Portrait study browser check | 8 captures; fonts loaded, no overflow or page/asset errors; all 8 visually inspected |
| Native favicon browser inspection | recognisable at actual 16px and 32px; [native-size browser proof](screenshots/v1.1/after/favicon-native-browser.png) |

The first browser run caught four compact-width notebook/Contact target overlaps. The notebook’s 44px minimum height caused the overlap, not the artwork. A ≤368px scene-width Contact correction fixed it without weakening the existing overlap tolerance. The final run above passed every case. Astro’s generated-trace hints are not application errors; no unrelated configuration fix was made.

### Comparable evidence

Before captures came from the existing build **without rebuilding**. After captures came from the final built application. Both use fresh contexts, DPR 1, 1440×900 desktop / 390×844 mobile, matching pointer/touch settings, reduced motion, fonts/images ready, real theme controls and fixed clock `2026-12-05T04:34:00Z`. Historical unversioned screenshots are untouched. Each before/after directory contains full page, hero, workbench, contact and footer for all four cases.

| Surface | Before | After |
| --- | --- | --- |
| Desktop dark hero | [before](screenshots/v1.1/before/desktop-dark-hero.png) | [after](screenshots/v1.1/after/desktop-dark-hero.png) |
| Desktop light hero | [before](screenshots/v1.1/before/desktop-light-hero.png) | [after](screenshots/v1.1/after/desktop-light-hero.png) |
| Mobile dark hero | [before](screenshots/v1.1/before/mobile-dark-hero.png) | [after](screenshots/v1.1/after/mobile-dark-hero.png) |
| Mobile light hero | [before](screenshots/v1.1/before/mobile-light-hero.png) | [after](screenshots/v1.1/after/mobile-light-hero.png) |
| Desktop dark workbench | [before](screenshots/v1.1/before/desktop-dark-workbench.png) | [after](screenshots/v1.1/after/desktop-dark-workbench.png) |
| Mobile light contact | [before](screenshots/v1.1/before/mobile-light-contact.png) | [after](screenshots/v1.1/after/mobile-light-contact.png) |
| Desktop dark footer | [before](screenshots/v1.1/before/desktop-dark-footer.png) | [after](screenshots/v1.1/after/desktop-dark-footer.png) |
| Mobile light full page | [before](screenshots/v1.1/before/mobile-light-page.png) | [after](screenshots/v1.1/after/mobile-light-page.png) |

All 12 responsive matrix cases remain in ignored `artifacts/screenshots/`. Full-page sheets, matching hero/scene/contact/footer captures and actual LED/favicon appearance were inspected. Rendered headings, biography, project descriptions, skill limits, eight timeline entries, tooltips and footer were read in context. No layout overflow or obscured production controls was observed.

Portrait review only: [Option A](visual-alternatives/issue-03-profile/option-a.html), [Option B mockup](visual-alternatives/issue-03-profile/option-b.html), with desktop/mobile light/dark PNGs beside each document. Production About remains portrait-free.

### Lighthouse comparison

Same recorded mobile profile: 412×823, DPR 1.75, simulated 150ms RTT, 1638.4kbps, CPU 4×, Chrome 159 / Lighthouse 13.7.0. Historical baseline was not rerun.

| Measurement | Historical baseline | Final v1.1 |
| --- | --- | --- |
| Performance | 93 | 96 |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 100 |
| LCP | 0.8s | 0.8s |
| CLS | 0.002 | 0.001 |
| TBT | 310ms | 220ms |

Final FCP 0.8s, Speed Index 0.9s, transfer 169.5KiB / 9 requests. Raw ignored reports: `artifacts/lighthouse/lighthouse-2026-12-05T16-23-45-456Z.report.json` and `.html`; fetch time reported by the audit `2026-12-05T16:23:50.196Z`. These are local lab measurements, not field data or a guaranteed performance improvement.

### Observed automatic deployment

Push of `4a85fbff5e5790fc0c821131bb4e765db000ea1e` triggered a successful [Cloudflare Pages check](https://github.com/JavanMyna/Monthly-Task-Dec-2026/runs/145742146444). Its real immutable preview is **https://c6f6bf56.mynarcos-workbench.pages.dev**, deployment `c6f6bf56-4edf-4315-99a9-6a2ae741ac22`.

That URL passed a real Chromium browser smoke check at 1440×900 and 390×844 in both themes: exact single tagline, all three object translations, working signature favicon, footer signature/status/version, exact three contact destinations/icons and no runtime/asset errors. Twelve live captures are retained under [deployed-4a85fbf](screenshots/v1.1/deployed-4a85fbf/desktop-dark-hero.png). No manual deployment or hosting/DNS/environment edit was performed. Dashboard build/environment configuration remains unverified; the historical runbook is not evidence of those settings.

Limits remain: LinkedIn HTTP 999 is **unverified**, not broken or independently confirmed; email delivery was not tested. Axe is not WCAG certification. No actual photograph was sourced or published. Original F1–F14 scores remain historical and unchanged.

### Application and study commits

| Issue | Commit |
| --- | --- |
| #1 signature | `068ca9de43d6cf91a222fa9788b98fc737fdce14` |
| #2 workbench and comparable evidence | `32e8978b7788925a2823b960b2157c5a7996b9c4` |
| #4 / #5 tagline and LED | `fd22431725bf5a322ad0779a6f942ddc1159c943` |
| #6 contact icons and shared invitation markup | `812e341c36b853ecd957e2a1f468e74d4fae9a00` |
| #7 copy and metadata | `fadcd275ef556238080ad7ddf7e7352fbd64a890` |
| #3 isolated studies | `4a85fbff5e5790fc0c821131bb4e765db000ea1e` |

Shared source lines and regression helpers span issue boundaries: the footer’s decorative LED hook accompanies its one-line signature markup; the concise invitation accompanies the one-line icon markup; public-surface metadata/copy assertions accompany the LED regression block. All application/test changes were verified together in the final green run before any push.
