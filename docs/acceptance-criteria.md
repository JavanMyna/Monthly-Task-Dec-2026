# mynarcOS — Acceptance Criteria

Status: **criteria exercised against the final implementation on 2026-12-05.** **12/14 scopes fully verified; F7 partial (LinkedIn HTTP 999); F13 blocked (Cloudflare authentication).** A criterion is satisfied only by observed evidence recorded in `docs/testing.md`, `done.md` or the scope register. Automated axe is not a WCAG certification.

## 1. Requirement traceability

| Requirement | Scopes |
| --- | --- |
| R1 hero/CTA | F4, F11 |
| R2 bio/skills | F3, F5, F11 |
| R3 ≥2 projects with description/stack/repo/demo | F1, F6, F11, F12 |
| R4 GitHub/LinkedIn/email | F7, F11 |
| R5 public source/clean README/no placeholders/broken links | F1, F2, F12, F14 |
| R6 optimized images | F12 |
| R7 HTTPS deployment | F2, F13 |
| R8 submission PR (preparation only) | F14 |
| B brief-only behaviors | F3–F12 |

## 2. Scope acceptance criteria

### F1 — Import and audit portfolio content and assets

- Source ledger exists covering identity, education, experience, awards, skills, projects, links and asset provenance, each with source URL/file and verification level.
- No invented claims; no phone, address or referee data migrated.
- Both selected project records have source evidence (repository/README/commits/demo); preview licensing and privacy boundaries recorded.
- Official README preserved verbatim in `docs/official-task.md`.

### F2 — Initialize Astro, Tailwind CSS and TypeScript

- `npm ci` succeeds from the lockfile.
- `npm run check` passes with strict TypeScript.
- `npm run build` succeeds to static `dist/`.
- No backend adapter, no hydrated framework, no `@astrojs/tailwind`.
- Node pin and exact resolved versions recorded; no `--force`/`--legacy-peer-deps` used.

### F3 — Design system and reusable components

- Both palettes render intentionally in light and dark.
- Body text ≥16px/1.6; metadata ≥12px; self-hosted fonts load with swap and correct Latin sources.
- Interactive contrast and visible focus checked against the stated tokens; any failure resolved with primary text, not by weakening the goal.
- Identity is visibly original — not a résumé or generic dashboard template; spacing/radius/border rules consistent.

### F4 — OS layout, navigation and hero

- Direct load of `/#projects` lands with the heading visible below the sticky bar (`scroll-margin-top` correct).
- All six native links and both hero CTAs reach their sections; Back returns to the previous hash.
- Scroll updates exactly one `aria-current='location'` and the status path without pushing history.
- At 390px, keyboard opens/closes the native `<details>` menu, selects a link, then content is visible.
- Skip link reaches `#main-content`; no content obstruction at any required width.
- Fixed test instant `2026-12-05T04:34:00Z` shows `12:34` Malaysia time regardless of browser timezone.
- With JS disabled, hero/profile/timeline/projects/contact and repo/demo anchors remain usable; no dead inspect/theme controls show.

### F5 — About and Toolbox

- Current USM Intelligent Computing and prior Life Science/KML story present; CGPA 4.00, experience, three SproutCube awards and CS Society involvement present as compact subsections.
- No "incoming" claim, no fake percentages/ratings, no unsupported expertise, no phone/referees.
- All content renders without JS; skill categories match the specified evidence-backed wording; "Building with now" marked as this project.

### F6 — Projects showcase and inspector

- Exactly two cards, each showing description, technologies, actual role/status and correct independent repository/demo hrefs.
- Previews are the genuine assets with correct captions/alt/licence boundaries.
- Keyboard activation opens the matching labelled native dialog with close focused; Tab/Shift+Tab stay inside; Escape, close button and outside-rectangle backdrop clicks close and restore the exact trigger.
- Clicks inside dialog content/padding do not close.
- 360px dialog fits margins, wraps title, close reachable, content scrolls without clipping.
- Card links work independently of dialogs/scripts.
- External new-tab links carry `rel='noopener noreferrer'` and accessible new-tab context; links are not nested in whole-card links.

### F7 — Contact and social links

- GitHub, `mailto:javanmyna.dev@gmail.com`, owner-supplied LinkedIn and personal-world links have correct hrefs and accessible names.
- No fabricated contact form or dead social control.
- LinkedIn independent verification remains documented as outstanding (authwall), not claimed as passed.

### F8 — Interactive isometric workbench

- Original cohesive SVG; single light direction; one desk plane; five objects consistently projected; ≤60KiB.
- All five objects produce mapped outcomes: laptop → `#projects`, notebook → `#profile`, toolbox → `#toolbox`, envelope → `#connect`, lamp → opposite theme with synchronized controls.
- Four equivalent standard navigation links exist.
- Keyboard/touch hit areas ≥44px, nonoverlapping, aligned at all six widths; hover/focus shows correct label/highlight.
- No hidden discovery dependency; reduced motion removes movement; no layout shift (reserved aspect ratio).

### F9 — Persistent theme

- Fresh storage + light OS → light before first paint; fresh storage + dark OS → dark before first paint.
- Each control updates root `data-theme`, both `aria-pressed` values and SVG lighting.
- Light/dark choices survive reload and override the opposite OS setting.
- Invalid stored `sepia` uses OS; throwing `SecurityError` storage produces no uncaught error and toggling still works in memory.
- System changes apply only until a manual choice.
- A second same-origin tab observes stored changes; remove/`clear()` returns to OS.
- Reduced-motion styles remove movement/smooth scroll/transitions.

### F10 — System Changelog timeline

- Eight factual entries in ascending order without JS; version labels presented as storytelling markers.
- No invented dates/releases; provenance recorded.

### F11 — Responsiveness and accessibility

- Widths 360, 390, 768, 1024, 1440, 1920 (height 900; 844 phone) in both themes: `scrollWidth <= clientWidth + 1`, long real name wraps readably, section content/CTAs visible, scene/hotspot boxes correct, no obstructive fixed bars, no clipped inspector.
- Keyboard-only paths pass; hover/focus states and touch targets verified; no-JS and reduced-motion checks pass.
- axe with WCAG 2.0/2.1/2.2 A/AA tags reports no violations on both themes, open mobile nav and open inspector.
- Real screenshots captured and visually inspected; retained set under `docs/screenshots/`; full matrix stays ignored.

### F12 — Assets, performance and links

- Generated images load with intrinsic dimensions and AVIF/WebP alternatives; captions correct; optimized outputs contain no EXIF/GPS.
- Workbench SVG ≤60KiB; initial compressed application JS ≤30KiB; no client framework.
- Page title, description, favicon and social image correct; without confirmed origin canonical absent; with real origin canonical/absolute URLs resolve there only.
- Link audit: both repos public; both demos render expected public interfaces; no proven-broken local/external destinations; unverifiable social targets listed separately; email checked as sourced `mailto` only.
- Lighthouse mobile run recorded with environment/profile, LCP, CLS and category scores; LCP ≤2.5s and CLS ≤0.1 under recorded profile; critical actionable findings fixed.
- If either primary demo genuinely fails, apply the Jess Boubie Craft contingency exactly and rerun checks; never count Safe2Save.

### F13 — Cloudflare Pages deployment

- An actual independent Pages HTTPS URL renders the implemented site.
- Deployed navigation, both themes, inspector open/close, project/contact links and canonical/OG URLs verified.
- Settings match the runbook (Git integration, branch `feat/mynarcos-portfolio`, Astro preset, `npm run build`, `dist`, build system v3, `NODE_VERSION=26.13.0`).
- Remains open if authentication/deployment is unavailable; local build is not proof.

### F14 — Documentation and submission preparation

- README rewritten with brand, intro, verified live URL only when deployed, genuine screenshots, philosophy, features, stack, structure, npm commands, build/deployment runbook, credits and honest compliance checklist.
- Required docs reflect actual implemented architecture and results; `done.md` records completed scopes, issue/commit references and evidence; `findings.md` records decisions/defects/limits without private data.
- `docs/submission-pr.md` prepared with title **December 2026: mynarcOS — The Builder's Workbench**, owner/target, source branch, real deployment link if any, four-section/two-project checklist, screenshot links, verification results and blockers.
- No upstream PR created; no invented issue numbers; progress calculation reproducible as fully verified scopes / 14 × 100.

## 3. Final outcome snapshot (2026-12-05)

| Scope | Outcome | Evidence |
| --- | --- | --- |
| F1 | verified | source ledger; preserved assignment; audits |
| F2 | verified | `npm ci`; check 35/0/0/0; build 1 static page |
| F3 | verified | both palettes; 12-case matrix; axe found 0 violations; Lighthouse accessibility 100 |
| F4 | verified | navigation/CTA/Back/active-path/mobile-keyboard/clock tests |
| F5 | verified | shipped factual profile and skill groups; final checks |
| F6 | verified | both cards; dialog focus/close/backdrop/360px tests |
| F7 | **partial** | GitHub/email/personal-world verified; LinkedIn HTTP 999 unverified |
| F8 | verified | all five workbench controls touch/keyboard; mapped hashes |
| F9 | verified | first paint, persistence, storage failure, cross-tab, opposite-OS |
| F10 | verified | eight static chronological entries |
| F11 | verified | 52 Playwright tests; matrix inspected; axe no violations |
| F12 | verified | metadata-clean assets; 44/0/1 links; Lighthouse 93/100/100/100 |
| F13 | **blocked** | Wrangler signed out; dashboard login wall; no Pages project |
| F14 | verified | docs + submission prepared; README final; no PR |

Progress: **12/14 = 85.7%**; F7 and F13 count zero. Local application verification is complete; official R7 (HTTPS deployment) remains unmet.

## 4. Global release gates

A **release** claim requires all of:

1. `npm ci && npm run check && npm run build` observed passing on the final edit batch.
2. All four Playwright specs passing on built output.
3. Link audit printed with no proven broken destinations and unverifiable targets separated.
4. Lighthouse artifact with recorded metrics.
5. Visual inspection of the 12-case matrix and retained screenshots.
6. Deployment proof at a real HTTPS URL; without it F13 stays open and the upstream submission is incomplete.
7. External independent checks recorded honestly (LinkedIn unverified; demos inspected as visitors).

No login, account, form submission, Firestore/Supabase write, tournament operation or email delivery test is authorized.
