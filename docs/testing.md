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
