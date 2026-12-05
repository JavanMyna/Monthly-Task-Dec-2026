# mynarcOS — Findings, Provenance and Decisions

Status: **final verification recorded 2026-12-05.** Results below are the final observed run. Verification levels describe provenance, not credential certification.

## 1. Repository, branch and tracking

- Target: `JavanMyna/Monthly-Task-Dec-2026`, public fork of `CS-Society-USM/Monthly-Task-Dec-2026`.
- Branch: `feat/mynarcos-portfolio`; `main` remains unmerged. No force/reset/rebase.
- Commits: `4e42138` (docs/scope register), `54fa24d` (pinned static Astro/Tailwind foundation), `be12a68` (workspace/workbench/themes/dialogs/assets), `afdf4c1` (52 tests, audits, selected screenshots). The branch is pushed; `origin/feat/mynarcos-portfolio` tracks through `afdf4c1`.
- **GitHub Issues remain disabled**, with **0 issues and 0 milestones** re-confirmed. Nothing was enabled; `docs/project-tracking.md` is authoritative. Scope IDs `F1`–`F14` are not issue numbers. Remote issues created/closed: **0/0**.
- Official assignment copied verbatim to `docs/official-task.md`.

## 2. Source ledger (content provenance)

Levels: **Owner-published**, **Independently published**, **Owner-supplied** (not publicly inspectable), **Public observation**.

| Claim / asset | Value used | Source | Level |
| --- | --- | --- | --- |
| Full name | Fredricko Emmory Pinso | Résumé `JavanMyna/portfolio/index.html`; GitHub; CS Society profile | Owner-published + independently published |
| Alias | JavanMyna | GitHub; MytaCatalogue README | Owner-published |
| Current study | BSc Computer Science (Intelligent Computing), USM, 2026–present | `cssocietyusm.com/about/fredricko-emmory-pinso/` | Independently published |
| Prior education | Kolej Matrikulasi Labuan, Life Science, 2025/2026, CGPA 4.00 | Résumé `#education` | Owner-published |
| Experience | Jess Boubie Craft personal assistant 2026 (website, stock); Borneo Native Festival vendor 2025 & 2026 | Résumé `#experience` | Owner-published |
| Involvement | Coordinator of Technical, CS Society USM, 2026/2027 | CS Society profile | Independently published |
| Awards | Bio-Inovasi 2026, KML: Platinum Award, Best Booth, Judges' Choice Award for SproutCube | Résumé `#awards` | Owner-published; no new claims |
| Development approach | Self-taught; practical/creative; collaborative; brief-first AI-assisted then personal review/testing/debugging | MytaCatalogue README | Owner-published |
| Email | `javanmyna.dev@gmail.com` | MytaCatalogue About | Owner-published |
| GitHub | `https://github.com/JavanMyna` | public account | Public observation |
| LinkedIn | `https://www.linkedin.com/in/fredricko-emmory-pinso-49b481449/` | supplied by owner; sign-in wall | **Owner-supplied, independently unverified** |
| Personal world | `https://javanmyna.fyi/` | owner site | Public observation |
| Timeline early entries | 2020 Python; 2023–2024 music/guitar; 2025/2026 matriculation; March 2026 computing; May–June 2026 Python/HTML/CSS/JS; July 2026 MytaCatalogue; September 2026 USM; November 2026 GameFest | MytaCatalogue `script.js` `TIMELINE`, résumé, GameFest source | Owner-published |
| MytaCatalogue | Repo/demo/stack/contributions | root HTML/CSS/JS, `js/supabaseClient.js`, `js/signWall.js`, `sql/signs_schema.sql`, README, `CNAME`, live site | Owner-published |
| MytaCatalogue preview | `assets/misc/devlogMyta01.png`, 1627×1196, caption **Original interface concept sketch** | raw GitHub asset | Owner-published; MIT |
| GameFest | Repo/demo/stack/team role | `GDGoC-USM/gamefest-tetrio-2026` README, `public/js/firebase-config.js`, contributor API | Team-published |
| GameFest contributions | Format/participant IDs, roster import, prediction locking, privacy-safe profiles, auth recovery, fewer leaderboard writes, deployment/maintenance | commits `d56d775f16`, `f2332e2fbe`, `60d148f785`, `63cc9e5292`, `368b355259`, `d703e0d276`, `ca7882094b` | Public observation; team credit required |
| GameFest preview | `.home-hero` screenshot at 1365px, 1200×513, no personal data | unauthenticated live demo | Public observation; editorial preview only |

### 2.1 Rejected/stale source material

- Résumé "incoming" wording and fixed project counts — outdated.
- Base64 portrait, phone, referees, unnecessary third-party details — excluded.
- MytaCatalogue live title "MitaCatalogue" — normalized to repository name **MytaCatalogue**.
- MytaCatalogue audio/panel JS and low-contrast CRT/pixel body styling — not copied.
- Safe2Save — paused/not usable; old GitHub Pages 404; excluded.
- Jess Boubie Craft — experience only; proprietary photos/content; conditional fallback only with an original illustration.
- MChan/Miya — no verified public source/demo; excluded.

## 3. Project and asset boundaries (final)

- Exactly two featured projects shipped: MytaCatalogue and the team-built GameFest TETR.IO Showdown. No third card.
- Both repositories and both demos returned HTTP 200; both demos rendered their expected public interfaces in Chrome 158 browser proof.
- **MytaCatalogue** asset: original concept sketch, eXIf chunk removed during processing, 1627×1196, MIT notice retained in `docs/asset-licenses/myta-catalogue.txt`.
- **GameFest** asset: 1200×513 `.home-hero` crop; metadata clean; **no LICENSE file** in the source repository (checked 2026-12-05; raw LICENSE returned 404). Used as an attributed editorial preview only, not redistributed under MIT. Provenance recorded in `docs/asset-licenses/gamefest-hero.txt`. No source code, bundled fonts, standalone logos or participant screenshots imported.
- If the GameFest hero ever contains personal data, replace it with an original SVG bracket illustration labelled **Project illustration**; do not alter the live page.
- Jess Boubie Craft contingency was not needed.

## 4. Technical decisions (as shipped)

| Decision | Rationale |
| --- | --- |
| Astro 7.4.14, `output: 'static'` | Static one-page site; no adapter/functions |
| Tailwind 4.3.5 via `@tailwindcss/vite` | Supported Vite 8 integration; no `@astrojs/tailwind` |
| TypeScript 6.0.3 | Matches `@astrojs/check@0.9.12` peer range; avoids forced installs |
| Node 26.13.0 pinned | Installed/supported; overridable on Pages |
| Self-hosted fontsource WOFF2 (Latin) | No third-party runtime requests; verified assets |
| `PUBLIC_SITE_URL` validated as exact HTTPS origin | `astro.config.mjs` rejects non-HTTPS or non-origin values; `site` set only when present. Canonical absent without it — correct with no deployment |
| Synchronous inline theme bootstrap | Correct first paint; storage failures caught; CSS OS fallback |
| Native `<dialog>` + `showModal()` | Native modality/inert background; small script, no framework |
| CSS `:has()` workbench highlight | No geometry script or delegated highlight logic |
| Single document scroll | Avoids nested viewport panes and mobile trapping |
| No analytics/backend/contact form | Static privacy-first brief; email is `mailto:` only |
| Cloudflare Pages Git integration | Owner-selected; separate project; no Direct Upload |

## 5. Actual defects found and fixed

1. **Desktop active navigation was wrong.** `html` `scroll-padding` and section `scroll-margin` were both applied, doubling the offset. Root-cause fix: remove duplicate padding.
2. **Native project dialog off-center.** Tailwind preflight `margin: 0` overrode UA dialog centering. Fixed with `margin: auto`.
3. **No-JS wide resize left closed mobile menu unreachable.** The closed `<details>` was hidden with its `<summary>`. Fixed to keep the summary operable at wide widths.
4. **Reduced motion erased static SVG perspective.** A universal transform reset removed static rotations. Fixed by scoping transform removal to scene hover CSS.
5. **Initial browser run timed out at 180s**, caused by the above plus harness issues; final run completed in 1.0m after fixes.
6. **Harness corrections:** ambiguous CTA locator; first-frame root-null instrumentation; hex color case; deterministic clock freeze; native browser-chrome focus allowance while asserting `:modal` (background page controls stayed inert). These were test defects, not product regressions.

Additional coverage added after review: touch/keyboard activation of all five objects, both-theme mobile menu and dialog axe, opposite-OS persisted prepaint, no-JS resize, static-perspective regression.

## 6. Final verification record

- `npm ci` passed; `npm run check` **35 files / 0 errors / 0 warnings / 0 hints**; build **1 static page**.
- Four Playwright specs: **52 passed / 1.0m**.
- Link audit: **44 verified / 0 broken / 1 unverified** (LinkedIn HTTP 999).
- Lighthouse 13.7 / Chrome 159 mobile 412×823 DPR1.75, 150ms RTT, 1638.4kbps, CPU 4×: **93 / 100 / 100 / 100**; LCP 0.8s, FCP 0.8s, TBT 310ms, CLS 0.002, SI 1.0s; 169 KiB, 9 requests.
- Assets: 19 images without EXIF/XMP/IPTC; social 1200×630; SVG 26,408 B; application JS 1,438 B gzip.
- 12-case visual matrix inspected; no overflow/clipping/obstruction. Selected proof under `docs/screenshots/`.
- Contrast by calculation across every surface: dark text minimums 14.84/7.08/6.06, border 4.46, CTA 5.11; light text minimums 12.27/5.23/7.91, border 3.60, CTA 7.13. All text ≥4.5:1; functional borders ≥3:1; no claim for decorative borders.
- Independent review closure: two independent reviewers confirmed all eight findings addressed, no new scoped issues.
- Browser discrepancy: Playwright Chromium **159** vs manual Chrome **158.0.8127.89**.
- Canonical absent without `PUBLIC_SITE_URL`; no invented host.

## 7. Privacy and ethical boundaries

- No phone, home address, referees, family/friends photos, base64 portrait, client contacts or proprietary client imagery in the UI or docs.
- No GameFest participant names, emails, IDs or historical participant screenshots.
- Social links limited to GitHub, sourced email, owner-supplied LinkedIn and personal-world site.
- No implication of unaided expertise or credential verification beyond recorded provenance.
- No authenticated scraping, account operations or production mutations.

## 8. Deployment and environment findings

- Node 26.13.0 / npm 11.20.0; Wrangler 4.130.0 **signed out**.
- An available browser redirected to `https://dash.cloudflare.com/login`; no authorized user-session relay is available. No login was attempted; **no Pages project or deployment was created**.
- Cloudflare's current Astro guidance steers new apps toward Workers, but Pages still supports Astro `npm run build` → `dist` with Git integration and Node overrides. Pages retained per owner choice; do not silently switch products.
- Required settings: project `mynarcos-workbench` (fallback `javanmyna-mynarcos-workbench`), branch `feat/mynarcos-portfolio`, Astro preset, repo root, `npm run build`, `dist`, build system v3, `NODE_VERSION=26.13.0`.
- After a real HTTPS origin exists, set `PUBLIC_SITE_URL`, rebuild, verify canonical/OG; never hardcode localhost/example hosts.

## 9. Residual limits

- **F7 partial:** LinkedIn cannot be independently verified behind HTTP 999/auth wall.
- **F13 blocked:** no HTTPS deployment proof; official R7 remains unmet.
- No field performance data; Lighthouse is a mobile lab measurement on this machine.
- Automated axe is not a WCAG certification; manual inspection supplemented it.
- Native dialog Tab may enter browser chrome when the document lacks focus; page background remains inert. Not treated as a page-control defect.
- Final documentation commit/push includes this handover; no self-referential documentation SHA is required.

## 10. Prioritized second-iteration refinements

1. **Deploy and prove HTTPS (highest, required).** Authenticate Cloudflare, create the Pages project with the runbook settings, inspect the real URL and set `PUBLIC_SITE_URL`; this is the only path to R7 and the upstream submission.
2. **Resolve F7 LinkedIn verification.** Owner should confirm the profile is publicly reachable (or supply a verifiable public profile URL). Until then keep it labelled owner-supplied.
3. **Reduce TBT (310ms) if cheap.** Perf is already 93; profile main-thread work and defer nonessential module initialization only if measurable, without breaking no-JS/first-paint behavior.
4. **Secure GameFest preview permission or swap to the original SVG bracket illustration.** The current editorial use is attributed but unlicensed; a licence or owner-approved substitute removes the remaining asset risk.
5. **Add CI for check/build/Playwright/axe** on the feature branch, mirroring the final commands, so regressions are caught before future pushes.
6. **Content confirmations (optional):** owner-confirmed dates for CS Society appointment and awards if they want dated timeline entries; no dates should be inferred.
7. **Post-deployment metadata audit** with the real origin (canonical, OG absolute URLs, social preview rendering) and a repeat link audit against the Pages URL.

## v1.1 Visual Polish findings

The earlier deployment/Issues limitations above are historical, not the current hosting or backlog state. Seven live issues now belong to `v1.1 — Visual Polish`. Original F1–F14 records and scores are unchanged.

- **Coffee identified:** the final `.wb-prop.wb-prop--mug` in `src/assets/workbench.svg` is the red coffee mug, handle, filled surface and shadow. It is decorative; there is no missing sixth control. Toolbox, mug and envelope were moved as complete objects without replacing their artwork.
- **Owner-source copy audit:** text from [portfolio HTML](https://github.com/JavanMyna/portfolio/blob/main/index.html), [MytaCatalogue README](https://github.com/JavanMyna/myta-catalogue/blob/main/README.md) and [script](https://github.com/JavanMyna/myta-catalogue/blob/main/script.js) informed the practical first-person copy. No résumé or embedded photograph was retrieved for use. AI-assisted implementation, personal review/testing/debugging, basic Python/C++ limits, team credit, education, experience and eight timeline facts remain explicit.
- **Icon provenance:** Tabler commit `61253b1946364dd4bb187b423eb43ff5b52ed8fd`, filled GitHub/LinkedIn and outline Gmail paths; unchanged drawing paths, inherited text color, decorative semantics. Full upstream MIT notice is retained in `docs/asset-licenses/tabler-icons.txt`. No dependency was added.
- **Tagline decision:** the owner’s execution adjustment supersedes the planned duplicated rail text. The exact tagline appears only in the hero; the sidebar duplicate and green dots are removed. Workspace ready keeps the sole static green LED.
- **Portrait decision:** no real photo, production image field, image slot or placeholder was added. The two HTML studies and eight captures are isolated under `docs/visual-alternatives/issue-03-profile/`. Option A is recommended: the workbench remains the visual anchor. B could improve recognition with an approved portrait but adds weight, cropping and asset maintenance. Issue #3 remains an owner decision.
- **Deployed baseline discovered:** HEAD `f700e561239d47ab5c0169801fef245665f1f3d3` has a successful Cloudflare Pages check, immutable preview `https://20a5e54f.mynarcos-workbench.pages.dev`, deployment `20a5e54f-ff10-411b-ab7a-7417598b48ae`. The public homepage is `https://mynarcos-workbench.pages.dev/`. An empty GitHub deployments list did not imply no deployment. No project was recreated; authenticated dashboard build/environment configuration remains unverified.
- **Evidence retention:** twenty immutable before captures came from the existing `dist/`, before rebuilding. Desktop 1440×900 and mobile 390×844, DPR 1, matching pointer modes and reduced motion, both themes selected through the header control, fixed clock `2026-12-05T04:34:00Z`. Existing unversioned screenshots are preserved; new evidence is under `docs/screenshots/v1.1/`.
- **Compact-target correction:** the first browser run passed 63 cases but found notebook/Contact target overlap at 360px and 390px in both themes. The notebook’s 44px minimum height extended past its proportional bottom edge. Contact now starts at the notebook’s right edge (`44.7917%`) only when the scene is ≤368px; art stays unchanged, minimum targets remain 44px and the original overlap tolerance is unchanged.
