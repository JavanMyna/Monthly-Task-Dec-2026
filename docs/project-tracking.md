# mynarcOS — Project Tracking

Status: **local register authoritative. All scopes pending.**

## 1. Remote issue state

Verified on the target fork `JavanMyna/Monthly-Task-Dec-2026`:

- GitHub Issues: **disabled**
- Existing issues: **0**
- Existing milestones: **0**
- No labels created
- No remote issues created or closed

Issues must **not** be enabled automatically. Scope IDs `F1`–`F14` are local stable identifiers, **not GitHub issue numbers**. If the owner later enables Issues, create the four milestones, the missing labels and all fourteen issues in the target fork only, using the bodies below verbatim. Permission failure keeps this local register as the fallback; it does not abandon tracking.

## 2. Milestones

| Milestone | Scopes |
| --- | --- |
| M1 · Foundation | F1, F2, F3 |
| M2 · Core Portfolio | F4, F5, F6, F7 |
| M3 · Creative Identity | F8, F9, F10 |
| M4 · Quality & Submission | F11, F12, F13, F14 |

## 3. Labels (create only if remote Issues is enabled)

`priority: essential`, `type: feature`, `type: infrastructure`, `type: documentation`, `type: testing`, `type: design`.

## 4. Register summary

| ID | Milestone | Title | Type | Depends on | Status |
| --- | --- | --- | --- | --- | --- |
| F1 | M1 | Import and audit existing portfolio content and assets | documentation | — | pending |
| F2 | M1 | Initialize Astro, Tailwind CSS and TypeScript | infrastructure | F1 | pending |
| F3 | M1 | Establish mynarcOS design system and reusable components | design | F2 | pending |
| F4 | M2 | Implement OS layout, navigation and hero | feature | F3 | pending |
| F5 | M2 | Implement About and Toolbox | feature | F1, F3 | pending |
| F6 | M2 | Implement Projects Showcase and inspector | feature | F1, F3, F4 | pending |
| F7 | M2 | Implement Contact and social links | feature | F1, F3 | pending |
| F8 | M3 | Implement interactive isometric workbench | design | F3, F4, F9 contract | pending |
| F9 | M3 | Implement persistent light/dark theme | feature | F3, F4; integrate F8 | pending |
| F10 | M3 | Implement System Changelog timeline | feature | F1, F3 | pending |
| F11 | M4 | Verify responsiveness and accessibility | testing | F4–F10 | pending |
| F12 | M4 | Optimize assets, performance and links | testing | F6, F8, F9, F11 | pending |
| F13 | M4 | Configure and verify Cloudflare Pages deployment | infrastructure | F2, F11, F12, auth | pending |
| F14 | M4 | Finalize documentation and prepare submission PR | documentation | all scopes assessed | pending |

## 5. Scope bodies

Each body follows the required structure: Objective, Relevant official requirement, Implementation scope, Task checklist, Acceptance criteria, Dependencies, Priority, Evidence/status. Requirement codes R1–R8 refer to `docs/requirements.md` §2; B1–B10 to §3.

---

### F1 · Foundation · Import and audit existing portfolio content and assets

**Objective.** Establish an audited, provenance-backed content base for mynarcOS and preserve the official assignment, before any UI migration.

**Relevant official requirement.** R1–R6 content and link claims; documentation. Brief: B9.

**Implementation scope.** Approach step 1 (preserve assignment and establish ownership); Approach step 4 (factual content decisions); verified-content and featured-project records in `docs/requirements.md`; source ledger in `findings.md`.

**Task checklist.**

- [ ] Re-read repository status, branch, remotes and any root instructions; preserve existing user changes.
- [ ] Create/use `feat/mynarcos-portfolio` without force/reset/rebase; keep `main` unmerged.
- [x] Copy the original `README.md` verbatim to `docs/official-task.md`.
- [x] Record identity, education, experience, awards, skills, project, link and asset provenance in the source ledger.
- [ ] Audit the public résumé, MytaCatalogue, GameFest and CS Society sources against the recorded facts.
- [ ] Confirm both selected project records have source evidence (repository, README, commits, demo).
- [ ] Record privacy exclusions and stale content that must not be migrated.
- [x] Establish the requirements/design/architecture/acceptance/testing documents and this register.

**Acceptance criteria.** Source ledger exists with a source and verification level per claim; no invented claims; no phone, address or referee data migrated; both selected projects have evidence; official README preserved verbatim.

**Dependencies.** None.

**Priority.** essential.

**Evidence/status.** pending. Partial evidence: `docs/official-task.md` preserved; `findings.md` source ledger and `docs/requirements.md` facts recorded. No content audit or branch check has been reported complete.

---

### F2 · Foundation · Initialize Astro, Tailwind CSS and TypeScript

**Objective.** Create the pinned, static Astro foundation and reproducible npm workflow.

**Relevant official requirement.** R5 public source/reproducible repo; R7 deployable static output.

**Implementation scope.** Approach step 2.

**Task checklist.**

- [ ] Create `package.json` (`mynarcos-workbench`, `1.0.0`, private, module), `package-lock.json`, `astro.config.mjs`, `tsconfig.json` extending `astro/tsconfigs/strict`.
- [ ] Add `.node-version` with `26.13.0`.
- [ ] Add `.gitignore` for dependencies, `.astro`, `dist`, `.env*`, Wrangler state, Playwright output, generated audit artifacts.
- [ ] Install exact runtime/build and development versions listed in `docs/architecture.md` §2 without `--force`/`--legacy-peer-deps`.
- [ ] Configure `output: 'static'`, Tailwind Vite plugin and `@import 'tailwindcss'`; no `@astrojs/tailwind`, adapter, React or hydration.
- [ ] Define the npm scripts for dev/check/build/preview/test/link/perf.
- [ ] Create typed data modules `src/data/profile.ts`, `projects.ts`, `skills.ts`, `timeline.ts`, `navigation.ts` with the published contracts.
- [ ] Verify `npm ci`, `npm run check`, `npm run build` on the initialized tree.

**Acceptance criteria.** `npm ci`, `npm run check`, `npm run build` succeed; static output has no backend adapter or hydrated framework; versions/peer constraints as pinned and documented.

**Dependencies.** F1.

**Priority.** essential.

**Evidence/status.** pending.

---

### F3 · Foundation · Establish mynarcOS design system and reusable components

**Objective.** Implement both palettes, typography, spacing, borders, controls and shared patterns so sections share one intentional identity.

**Relevant official requirement.** R2 presentation; B1/B3.

**Implementation scope.** Approach step 3; `docs/design-system.md`.

**Task checklist.**

- [ ] Create `src/styles/global.css` with both token palettes, spacing/radii scales, focus and control styles.
- [ ] Define Latin-only `@font-face` entries for Space Grotesk, Inter and JetBrains Mono from verified package assets; import Press Start 2P `latin-400.css`; swap/preload rules.
- [ ] Create `WorkspaceLayout.astro`, `SystemBar.astro`, `Navigation.astro`, `StatusBar.astro`.
- [ ] Create `SectionHeading.astro`, `ThemeToggle.astro`, `ProjectCard.astro`, `ProjectInspector.astro` shells as needed by later scopes.
- [ ] Implement the desktop/mobile layout shells, skip link, section numbering and technical background rules.
- [ ] Check both palettes for readable body/interactive contrast and visible focus; fix failures with primary text.

**Acceptance criteria.** Both themes render intentionally; body text ≥16px/1.6 and metadata ≥12px; fonts load correctly; focus/interactive contrast checked; identity is not a résumé/dashboard template.

**Dependencies.** F2.

**Priority.** essential.

**Evidence/status.** pending.

---

### F4 · Core Portfolio · Implement OS layout, navigation and hero

**Objective.** Provide the navigable six-section shell and factual hero, usable without JS.

**Relevant official requirement.** R1 hero/CTA; B2/B3/B4 navigation.

**Implementation scope.** Approach steps 3 and 4 (Hero); `full` layout contract in `docs/design-system.md`.

**Task checklist.**

- [ ] Compose six stable sections in `index.astro` with IDs `home`, `profile`, `projects`, `toolbox`, `changelog`, `connect`.
- [ ] Implement six native path-style anchors with exact hrefs.
- [ ] Implement sticky top bar, desktop rail, tablet wrapping nav, mobile `<details>` nav, bottom status bar and safe-area handling.
- [ ] Implement the hero: headline, name, alias, USM Intelligent Computing identity, concise sentence, **View Projects** and **Contact Me**.
- [ ] Add `src/scripts/navigation.ts`: close mobile menu on activation/Escape; IntersectionObserver for one `aria-current='location'` and status path; no history rewrites.
- [ ] Add `src/scripts/clock.ts`: immediate + per-minute `Intl.DateTimeFormat` for `Asia/Kuala_Lumpur`; no aria-live.
- [ ] Add skip link, `scroll-margin-top` and correct heading order.
- [ ] Verify JS-disabled content and anchor usability; hide JS-only controls without JS.

**Acceptance criteria.** Direct `#projects` landing is not obscured; all nav/CTA paths and Back work; current path updates without history pushes; mobile keyboard flow passes at 390px; skip link works; fixed-instant clock shows `12:34`; no-JS content remains usable.

**Dependencies.** F3.

**Priority.** essential.

**Evidence/status.** pending.

---

### F5 · Core Portfolio · Implement About and Toolbox

**Objective.** Present the factual biography, education/experience/awards/involvement and evidence-backed skills.

**Relevant official requirement.** R2 bio and tech stack; B8.

**Implementation scope.** Approach step 4 (Profile, Toolbox); content in `docs/requirements.md` §4.2/§4.4.

**Task checklist.**

- [ ] Implement `Profile.astro`: Life Science → computing transition, USM studies, KML CGPA 4.00, business/festival experience, three SproutCube awards, CS Society involvement.
- [ ] Summarize prior school/matric leadership only where sourced; add no dates.
- [ ] Implement `Toolbox.astro` with the six specified categories and evidence-backed descriptions.
- [ ] Mark "Building with now" as this project, not prior expertise.
- [ ] Remove "incoming" copy, fixed project counts, phone, address and referees.
- [ ] Verify all content renders without JS and without overflow at required widths.

**Acceptance criteria.** Current USM/prior Life Science story present; no outdated incoming claim, fake percentages or unsupported expertise; skill categories correct; content renders without JS.

**Dependencies.** F1, F3.

**Priority.** essential.

**Evidence/status.** pending.

---

### F6 · Core Portfolio · Implement Projects Showcase and inspector

**Objective.** Show exactly two complete project cards with genuine previews, direct links and accessible native dialogs.

**Relevant official requirement.** R3 ≥2 projects with description, stack, repo, demo; B6.

**Implementation scope.** Approach step 6; Approach step 4 (Selected Builds); project records in `docs/requirements.md` §4.3.

**Task checklist.**

- [ ] Download/import the MytaCatalogue concept sketch and GameFest `.home-hero` screenshot as `src/assets/projects/myta-concept.png` and `gamefest-hero.png`; inspect actual formats.
- [ ] Render both cards with preview/caption, name, description, role/status, technologies, direct **Repository**/**Live demo** links and hidden-until-JS **Inspect project**.
- [ ] Implement distinct card hierarchy (MytaCatalogue larger preview; GameFest denser technical emphasis) and stacking.
- [ ] Server-render one `<dialog>` per card with titlebar, heading, close, larger preview, purpose, contributions, implementation, technologies, links.
- [ ] Add `src/scripts/project-inspector.ts`: open/showModal, trigger storage, focus close, restore trigger, scroll lock.
- [ ] Implement Escape, close button and outside-rectangle backdrop close; block inside content/padding closes.
- [ ] Add `aria-labelledby` and short `aria-describedby`; ensure 360px fit and internal scrolling.
- [ ] Verify no nested whole-card link and external new-tab semantics.

**Acceptance criteria.** Two repos/demos independently checked; every R3 field visible; keyboard/Escape/backdrop/focus restore pass; 360px dialogs fit and scroll; direct links work without JS.

**Dependencies.** F1, F3, F4.

**Priority.** essential.

**Evidence/status.** pending.

---

### F7 · Core Portfolio · Implement Contact and social links

**Objective.** Provide correct, accessible contact and social destinations without a backend.

**Relevant official requirement.** R4 GitHub/LinkedIn/email; B.

**Implementation scope.** Approach step 4 (Connect); identity table in `docs/requirements.md` §4.1.

**Task checklist.**

- [ ] Implement `Connect.astro` with GitHub, `mailto:javanmyna.dev@gmail.com`, owner-supplied LinkedIn and `https://javanmyna.fyi/` bridge.
- [ ] Use accessible names and external new-tab semantics.
- [ ] Omit any contact form, "coming soon" control or fabricated service.
- [ ] Record the LinkedIn independent-verification limitation for the final compliance report.
- [ ] Verify hrefs and keyboard/touch activation at required widths.

**Acceptance criteria.** Correct working hrefs and accessible names; no fabricated contact/form; LinkedIn remains documented as owner-supplied/independently unverified if the authwall persists.

**Dependencies.** F1, F3.

**Priority.** essential.

**Evidence/status.** pending.

---

### F8 · Creative Identity · Implement interactive isometric workbench

**Objective.** Build the original SVG desk scene with five accurate native controls that map to sections and theme.

**Relevant official requirement.** B4; design identity (not upstream-mandated).

**Implementation scope.** Approach step 5; workbench contract in `docs/design-system.md` §8. Requires the shared theme contract in F9.

**Task checklist.**

- [ ] Create `src/assets/workbench.svg` with the specified viewBox, desk plane, thickness/legs, five consistently projected objects, one light direction and code motif.
- [ ] Inline the SVG in `Workbench.astro` with reserved aspect ratio and theme-variable material fills.
- [ ] Add five native HTML controls positioned from viewBox geometry by percentage; implement laptop/notebook/toolbox/envelope actions and lamp theme toggle.
- [ ] Enforce ≥44px nonoverlapping touch regions at six widths; keep drawn objects inside their regions.
- [ ] Add labels, hover/focus highlight via CSS `:has()`, visible focus, reduced-motion handling.
- [ ] Hide JS-only lamp control until wired; keep scene illustration useful without JS.
- [ ] Verify no layout shift, no motion loops, and synchronization with F9 controls.

**Acceptance criteria.** All five objects produce mapped outcomes; four standard links duplicate destinations; keyboard/touch boxes align at six widths; hover/focus labels correct; no layout shift.

**Dependencies.** F3, F4, F9 contract.

**Priority.** essential.

**Evidence/status.** pending.

---

### F9 · Creative Identity · Implement persistent light/dark theme

**Objective.** Deliver prepaint-correct, persistent, synchronized theming for the whole surface.

**Relevant official requirement.** B5 (upstream optional dark/light bonus).

**Implementation scope.** Approach step 5; theme contract in `docs/design-system.md` §9 and `docs/architecture.md` §7.

**Task checklist.**

- [ ] Add `src/scripts/theme-bootstrap.js` and inline it synchronously in `<head>` before CSS/body paint.
- [ ] Read only `mynarcos-theme`; accept only `light`/`dark`; fall back to `prefers-color-scheme`; set `data-theme`, `data-theme-source`, `color-scheme`.
- [ ] Implement `src/scripts/theme.ts` exports and delegated `[data-theme-toggle]` handling for both controls.
- [ ] Update both `aria-pressed` states and SVG lighting on change.
- [ ] Persist manual choices; catch storage failures; toggle in memory when storage throws.
- [ ] Follow OS changes only while source is `system`; handle cross-tab storage changes, removal and `storage.clear()`.
- [ ] Add CSS `prefers-color-scheme` fallback when JS is disabled.
- [ ] Ensure no duplicate listeners and no uncaught storage errors.

**Acceptance criteria.** Both first-visit schemes correct before paint; persisted overrides survive reload; malformed/denied storage handled; OS changes only until manual; cross-tab sync and removal behavior pass; both controls synchronized; reduced motion respected.

**Dependencies.** F3, F4; integrated with F8.

**Priority.** essential.

**Evidence/status.** pending.

---

### F10 · Creative Identity · Implement System Changelog timeline

**Objective.** Render the eight factual, dated entries as a static chronological changelog.

**Relevant official requirement.** B7.

**Implementation scope.** Approach step 4 (Timeline); timeline table in `docs/requirements.md` §4.5.

**Task checklist.**

- [ ] Populate `src/data/timeline.ts` with the eight entries, version labels, dates, descriptions and source URLs.
- [ ] Implement ordered `Changelog.astro` with clear version/date hierarchy and no invented release semantics.
- [ ] Ensure full content renders without JS and reads correctly at all widths.
- [ ] Cross-check early entries against MytaCatalogue `TIMELINE`, education against the résumé, November against GameFest source.

**Acceptance criteria.** Eight factual entries appear in ascending order without JS; no invented dates/releases; provenance recorded.

**Dependencies.** F1, F3.

**Priority.** essential.

**Evidence/status.** pending.

---

### F11 · Quality & Submission · Verify responsiveness and accessibility

**Objective.** Exercise the implemented surface across widths, themes, input modes and assistive checks; fix real defects.

**Relevant official requirement.** R1–R4 usability; B10; upstream responsive-polish bonus.

**Implementation scope.** Approach step 8; `docs/testing.md` §§4–5.

**Task checklist.**

- [ ] Install Chromium and run the four focused Playwright specs against built output.
- [ ] Execute the six-width × two-theme matrix, keyboard/no-JS/reduced-motion/dialog/axe checks.
- [ ] Fix root-cause defects, then rerun affected specs plus final check/build.
- [ ] Capture and visually inspect the full matrix; retain the selected genuine screenshot set under `docs/screenshots/`.
- [ ] Record browser version, viewport, theme, result and limitations in `docs/testing.md`.

**Acceptance criteria.** No horizontal overflow, obscured controls or clipped dialogs at named widths; keyboard paths pass; no axe WCAG A/AA violations; real screenshots reviewed; evidence recorded.

**Dependencies.** F4–F10.

**Priority.** essential.

**Evidence/status.** pending.

---

### F12 · Quality & Submission · Optimize assets, performance and links

**Objective.** Optimize images/fonts/SVG, complete metadata, audit links and measure the page.

**Relevant official requirement.** R5 no broken links/placeholders; R6 optimized images.

**Implementation scope.** Approach step 7 and Approach step 8 audits; `docs/testing.md` §6–7.

**Task checklist.**

- [ ] Convert/import project previews through `astro:assets` `<Picture>` with AVIF/WebP, widths 480/800/1200, dimensions, alt, lazy loading.
- [ ] Verify optimized outputs contain no EXIF/GPS; workbench SVG ≤60KiB; initial compressed JS ≤30KiB.
- [ ] Create original `public/favicon.svg` and 1200×630 social SVG; convert once with Sharp to `public/assets/social-card.png`.
- [ ] Add title, description, favicon, OG/Twitter metadata; canonical/absolute URLs only with confirmed `PUBLIC_SITE_URL`.
- [ ] Implement `scripts/check-links.mjs` and run it against the preview; classify verified/broken/unverified.
- [ ] Implement and run `scripts/audit-performance.mjs`; record environment, LCP, CLS and category scores.
- [ ] Fix critical actionable findings and rerun affected checks.

**Acceptance criteria.** Images have dimensions and stripped metadata; no proven broken links; unverifiable social targets listed separately; measured performance/CLS documented; critical defects fixed.

**Dependencies.** F6, F8, F9, F11.

**Priority.** essential.

**Evidence/status.** pending.

---

### F13 · Quality & Submission · Configure and verify Cloudflare Pages deployment

**Objective.** Deploy the feature branch as a separate Pages project and verify the actual HTTPS site.

**Relevant official requirement.** R7 HTTPS deployment; upstream Cloudflare recommendation.

**Implementation scope.** Approach step 9; runbook in `docs/architecture.md` §11.

**Task checklist.**

- [ ] Push only `feat/mynarcos-portfolio` with `git push -u origin feat/mynarcos-portfolio`.
- [ ] Authenticate Cloudflare when an authorized session exists; never expose tokens or use temporary accounts.
- [ ] Create **mynarcos-workbench** (fallback **javanmyna-mynarcos-workbench**) through Pages Git integration.
- [ ] Set production branch `feat/mynarcos-portfolio`, Astro preset, root, `npm run build`, `dist`, build system v3, `NODE_VERSION=26.13.0`.
- [ ] Inspect the assigned HTTPS URL: desktop/mobile, navigation, themes, projects and inspector.
- [ ] Set `PUBLIC_SITE_URL` to the confirmed origin, rebuild, and verify canonical/OG URLs.
- [ ] Record project name, hostname, build/deployment identifiers and commit SHA.

**Acceptance criteria.** Actual independent Pages HTTPS URL renders the site; deployed feature checks pass; metadata resolves to that origin; scope remains open when authentication or deployment is unavailable. A local build is not proof.

**Dependencies.** F2, F11, F12 plus Cloudflare account authorization.

**Priority.** essential.

**Evidence/status.** pending — known blocker: Cloudflare unauthenticated (Wrangler 4.130.0, no session). No deployment attempted.

---

### F14 · Quality & Submission · Finalize documentation and prepare submission PR

**Objective.** Reconcile evidence into honest documentation, handover and a prepared upstream submission without creating it.

**Relevant official requirement.** R5 README/public source; R8 submission preparation only.

**Implementation scope.** Approach step 10; final docs and `docs/submission-pr.md`.

**Task checklist.**

- [ ] Rewrite `README.md` with brand, intro, verified live URL only when deployed, genuine screenshots, philosophy, features, stack, structure, npm runbook, credits and compliance checklist.
- [ ] Update implementation/testing/deployment sections of all required docs to observed state.
- [ ] Update this register, `done.md` and `findings.md` with real evidence, commit references and blockers.
- [ ] Prepare `docs/submission-pr.md` with title **December 2026: mynarcOS — The Builder's Workbench**, owner/target, branch, deployment link if any, four-section/two-project checklist, screenshot links, verification results and blockers.
- [ ] Compute scope progress as fully verified scopes / 14 × 100; partial/blocked scopes count zero.
- [ ] Do not create the upstream PR; do not invent issue numbers.

**Acceptance criteria.** Documentation reflects real state and blockers; prepared submission file exists; no unauthorized upstream PR; progress calculation reproducible; compliance table distinguishes official mandates, brief-only features and unresolved items.

**Dependencies.** All scopes assessed (not falsely declared complete).

**Priority.** essential.

**Evidence/status.** pending. Partial: requirement, design, architecture, acceptance, testing, tracking and findings documents exist; README and submission file intentionally not written yet.

## 6. Progress calculation

Scope progress = **fully verified completed scopes / 14 × 100**. Currently **0 / 14 = 0%**. Partial work (documentation scaffolding, preserved README) counts zero until parent-supplied execution evidence satisfies the acceptance criteria. This is scope progress only, not a claim that all mandatory submission requirements pass.

## 7. Evidence reconciliation rules

- Close/complete a scope only for observed acceptance; code generation is not acceptance.
- Link actual commits, test output summaries and screenshot paths when available.
- Keep deployment and independently unverifiable social checks open/partial.
- Distinguish local scope completion from remote issue state: remote issues created/closed = **0/0**.
- Never fabricate issue numbers, dates, credentials or test results.
