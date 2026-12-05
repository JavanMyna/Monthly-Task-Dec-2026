# mynarcOS — Requirements

Status: **implemented and locally verified 2026-12-05; HTTPS deployment blocked; LinkedIn independently unverified.** The requirements below are the shipped contract. Evidence is recorded in `docs/testing.md`, `done.md` and `findings.md`.

## 1. Project identity

- Product: **mynarcOS — The Builder's Workbench**
- Owner: **Fredricko Emmory Pinso**, developer alias **JavanMyna**
- Target repository: `JavanMyna/Monthly-Task-Dec-2026` (fork of `CS-Society-USM/Monthly-Task-Dec-2026`)
- Branch: `feat/mynarcos-portfolio`; `main` stays unmerged
- Hosting intent: a separate Cloudflare Pages project named **mynarcos-workbench** via Git integration
- Deliverable: static single-page Astro site with six sections, original SVG workbench, persistent themes, project inspectors, factual biography/timeline, documentation and prepared upstream submission

This file distinguishes three requirement classes:

- **R1–R8** — mandates from the official assignment README (`docs/official-task.md`, verbatim copy of the original `README.md`).
- **B1–B10** — additional behavior required by the user's approved brief; not upstream mandates.
- **E1–E9** — explicit exclusions / prohibited content.

## 2. Official assignment mandates (R1–R8)

Source: `docs/official-task.md`, sections "Core Requirements" and "Submission Checklist".

| ID | Mandate | Minimum evidence |
| --- | --- | --- |
| R1 | Hero/introduction: who the owner is, what they study/do, clear call to action (e.g. View Projects or Contact Me) | Hero with name, alias, academic identity, intro sentence, two CTAs to `#projects` and `#connect` |
| R2 | About & tech stack: brief bio plus languages, frameworks and tools | Profile section with factual bio; Toolbox with grouped skills |
| R3 | Projects showcase: at least 2 projects, each with description, tech stack tags, GitHub repo link and live demo link | Exactly two featured projects, complete cards + inspectors, links independently checked |
| R4 | Contact/socials: GitHub, LinkedIn, email | Visible, working links with accessible names |
| R5 | Public repository with clean README; no placeholder text; no broken links | Public target repo, rewritten README, link audit, no Lorem ipsum/dead controls |
| R6 | Images compressed/optimized so the site loads fast | `astro:assets` responsive images, SVG scene, optimized assets, metadata stripped |
| R7 | Live deployment accessible over HTTPS | Cloudflare Pages deployment verified at its actual HTTPS URL |
| R8 | Make a pull request to submit the monthly task | Prepared submission title/body in `docs/submission-pr.md`; **no PR created without owner authorization** |

Official assignment is deliberately permissive about stack ("Anything goes"), styling, hosting (Cloudflare strongly recommended, others accepted) and domain. The approved brief tightens these to Astro + Tailwind + TypeScript on Cloudflare Pages.

## 3. Brief-only requirements (B)

These are user-required additions. They are **essential to this approved brief** even where the upstream task marks them optional (theme toggle, responsive polish are upstream bonus items; the others are original).

| ID | Requirement |
| --- | --- |
| B1 | Distinct mynarcOS visual identity: two complete token palettes, self-hosted fonts, technical/workspace shell, no generic dashboard/resumé template |
| B2 | Six-section single-document workspace: Home `~/home`, About `~/profile`, Projects `~/projects`, Toolbox `~/toolbox`, Timeline `~/changelog`, Contact `~/connect` |
| B3 | OS-style shell: sticky system bar, fixed desktop navigation rail, responsive wrapping nav / native `<details>` mobile nav, status bar with truthful state, version and live Malaysia-time clock |
| B4 | Original interactive SVG workbench with five native HTML controls (laptop, notebook, toolbox, envelope, lamp) mapping to sections/theme, accessible by keyboard and touch |
| B5 | Persistent light/dark theme: pre-paint bootstrap, storage key `mynarcos-theme`, OS default, manual override, cross-tab sync, shared lamp + conventional toggle |
| B6 | Accessible native `<dialog>` project inspectors with focus trap/restore, Escape, explicit close, outside-rectangle backdrop close, scroll lock, 360px fit |
| B7 | System Changelog timeline with eight factual, version-labelled entries, chronological, available without JS |
| B8 | Factual profile: Life Science → computing transition, KML CGPA 4.00, USM studies, work/festival experience, SproutCube awards, CS Society involvement |
| B9 | Documentation set (`docs/*`, `done.md`, `findings.md`) with source provenance, privacy boundaries, acceptance evidence and exact deployment runbook |
| B10 | Responsive/accessibility quality at six widths in both themes, keyboard/no-JS/reduced-motion behavior, measured Lighthouse performance |

## 4. Content requirements and verified facts

All public claims must be traceable. Source annotations are provenance, not a claim that a credential was independently verified.

### 4.1 Identity and contact

| Field | Required value | Provenance |
| --- | --- | --- |
| Full name | Fredricko Emmory Pinso | Résumé `portfolio/index.html` header; owner GitHub/CS Society profile |
| Developer alias | JavanMyna | GitHub account; MytaCatalogue README |
| Academic identity | BSc Computer Science (Intelligent Computing), Universiti Sains Malaysia, 2026–present | Public CS Society profile (`cssocietyusm.com/about/fredricko-emmory-pinso/`); Year 1 Intelligent Computing |
| GitHub | `https://github.com/JavanMyna` | Public account |
| Email | `mailto:javanmyna.dev@gmail.com` | Public developer email in MytaCatalogue About |
| LinkedIn | `https://www.linkedin.com/in/fredricko-emmory-pinso-49b481449/` | Owner-supplied; page contents behind sign-in wall — **independently unverified** |
| Personal world | `https://javanmyna.fyi/`, label "Explore my personal world." | Owner-published site |

### 4.2 Biography, education, experience

- **Prior education:** Kolej Matrikulasi Labuan, Life Science, 2025/2026, CGPA **4.00** — owner-published résumé `#education`.
- **Current study:** BSc Computer Science (Intelligent Computing), USM, 2026–present. Public UI prefers enduring "undergraduate" wording over a permanent "Year 1" claim.
- **Experience:** Jess Boubie Craft personal assistant, 2026 — website development/maintenance and stock tracking. Festival vendor, Borneo Native Festival, 2025 and 2026 — customer communication. Résumé `#experience`; concise factual prose only, no client contacts/images.
- **Involvement:** Coordinator of Technical, CS Society USM, 2026/2027 — independently published at the CS Society profile. No invented appointment month; never say "elected".
- **Achievement:** Bio-Inovasi 2026 (KML): **Platinum Award, Best Booth, Judges' Choice Award for SproutCube** — owner-published résumé; provenance recorded; no additional award claims.
- **Development approach:** self-taught; practical/creative web software; collaborative development; brief-first AI-assisted implementation followed by personal review, testing and debugging (as described in MytaCatalogue README). Do not imply unaided expertise.
- **Early context:** first Python exploration 2020; self-taught music/guitar and composition 2023–2024; chose computing in March 2026; Python then HTML/CSS/JS May–June 2026; USM enrollment September 2026. Source: MytaCatalogue `TIMELINE` and résumé.
- Prior school/matric leadership may be summarized without new dates.

### 4.3 Featured projects (exactly two)

**P1 — MytaCatalogue** (`id: 'myta-catalogue'`)

- Period July 2026; role **Designer & developer**; status **Live**
- Repository `https://github.com/JavanMyna/myta-catalogue`; demo `https://javanmyna.fyi/`
- Description: "An interactive personal portfolio built around a clickable room, with creative galleries and a Supabase-backed guestbook."
- Technologies: HTML, CSS, JavaScript, Supabase, PostgreSQL, GitHub Pages
- Purpose: make personal creative work explorable through physical objects rather than a conventional list
- Contributions: original room/hotspot concept and interface, interaction implementation, guestbook integration, custom-domain setup
- Implementation: percentage-positioned object controls; vanilla JS panel interactions; Supabase/Postgres guestbook with row-level security; documented AI-assisted process retained
- Required preview asset: `src/assets/projects/myta-concept.png`, sourced from `https://raw.githubusercontent.com/JavanMyna/myta-catalogue/main/assets/misc/devlogMyta01.png` (observed 1627×1196), caption **Original interface concept sketch**, alt describes mobile/desktop room wireframe
- Asset licence: original MIT notice retained at `docs/asset-licenses/myta-catalogue.txt`
- Caveat: do not promise every legacy runtime feature is bug-free

**P2 — GameFest TETR.IO Showdown** (`id: 'gamefest-tetrio'`)

- Period November 2026; role **Developer & maintainer · team project**; status **Event completed · demo online**
- Repository `https://github.com/GDGoC-USM/gamefest-tetrio-2026`; demo `https://gamefest-tetrio-2026.web.app/`
- Description: "A team-built tournament platform for match results, audience predictions, rankings and an administrator-operated Lucky Draw."
- Event concluded 28 November 2026; registration must not be advertised as ongoing
- Technologies: HTML, CSS, JavaScript, Firebase Authentication, Cloud Firestore, Firebase Hosting
- Contributions: tournament-format/participant-ID implementation, validated roster import, prediction locking, privacy-safe profiles, authentication recovery, reduced redundant leaderboard writes, Firebase deployment workflows and maintenance. Evidence: JavanMyna-authored commits `d56d775f16`, `f2332e2fbe`, `60d148f785`, `63cc9e5292`, `368b355259`, `d703e0d276`, `ca7882094b`
- Team credit required; do not claim sole authorship or others' wheel/statistics work
- Implementation: ES modules, Firebase-backed event state, validated admin workflows, targeted updates
- Required preview asset: a capture of only `.home-hero` on the unauthenticated demo at 1365px width, observed crop 1200×513, with no personal data; attributed editorial preview, **not** an asset licence grant
- GameFest repository has **no LICENSE file** (checked 2026-12-05; raw LICENSE returned HTTP 404), so: no source import, no bundled fonts, no standalone logos, no historical participant screenshots

**Contingency:** only if one selected demo is genuinely unavailable in a browser, replace that one entry with **Jess Boubie Craft** (`id: 'jess-boubie-craft'`, period 2026, role Designer & developer · client website, status Live, repository `https://github.com/JavanMyna/jess-boubie-craft`, demo `https://jessboubiecraft.com/`, technologies HTML/CSS/JS/Cloudflare Workers, implementation static browser pages via Cloudflare Static Assets). Create an original neutral catalogue-flow SVG thumbnail (`src/assets/projects/jess-illustration.png`, caption **Project illustration**) with no real products, prices, logo, client name, contacts or proprietary pictures. Reverify the repo/README/source/rendered catalogue first. Never use paused Safe2Save as fallback; never add a third card when both primary demos work.

### 4.4 Toolbox categories

- **Languages:** JavaScript; Python — basic; C++ — basic
- **Frontend:** HTML; CSS; vanilla browser JavaScript
- **Backend & data:** Supabase/PostgreSQL; Firebase Authentication; Cloud Firestore
- **Developer tools:** Git; GitHub; browser debugging; brief-first AI-assisted workflow
- **Deployment:** GitHub Pages; Cloudflare; Firebase Hosting
- **Building with now:** Astro; TypeScript; Tailwind CSS — denotes this project, not prior expertise

No ratings, percentages or logo wall. Descriptions must be evidence-backed.

### 4.5 Timeline entries (ascending)

| Version | Date label | Title/event |
| --- | --- | --- |
| v0.1 | 2020 | First Python exploration |
| v0.2 | 2023–2024 | Self-taught music/guitar and composition |
| v0.3 | 2025/2026 | Life Science matriculation (KML) |
| v0.4 | March 2026 | Chose computing |
| v0.5 | May–June 2026 | Python, then HTML/CSS/JS |
| v0.6 | July 2026 | MytaCatalogue |
| v0.7 | September 2026 | USM enrollment |
| v0.8 | November 2026 | Collaborative GameFest development |

Version labels are storytelling markers, not historical software releases. No invented dates for awards/appointments; no chronological claims for conflicting Jess/Safe2Save dates.

## 5. Explicit exclusions (E)

| ID | Exclusion |
| --- | --- |
| E1 | No phone number, home address or referee block from the old résumé |
| E2 | No friends/family photos, base64 portrait migration, client personal contacts or proprietary Jess Boubie Craft photos/content |
| E3 | No "incoming" student copy or fixed/outdated project counts from the old résumé |
| E4 | No third project/card; no unverified or private projects; no paused Safe2Save demo |
| E5 | No fabricated links, placeholder text, dead "coming soon" social controls, or invented issue numbers/dates/credentials |
| E6 | No contact form, backend, database/auth integration, analytics or embeds in this site |
| E7 | No nested viewport scroll panes; no boot sequence, flicker, forced audio; scanlines limited to the SVG scene |
| E8 | No client-side framework/hydration, no Cloudflare server adapter, no `@astrojs/tailwind` |
| E9 | No writes to reference/upstream repositories; no upstream PR creation; no force push/merge into `main`; never enable GitHub Issues |

## 6. Open dependencies and blockers

- Cloudflare authentication unavailable: Wrangler 4.130.0 signed out; an available browser redirected to the login wall and no authorized user-session relay exists. No Pages project or URL exists; F13 remains open.
- LinkedIn page contents are behind an auth/anti-bot wall (HTTP 999); the link is owner-supplied and reported as independently unverified.
- GameFest has no LICENSE file; only an attributed screenshot preview is used.
- GitHub Issues confirmed disabled on the target with zero issues/milestones; the local register in `docs/project-tracking.md` is authoritative. Issues must not be enabled.

## 7. Related documents

- `docs/official-task.md` — preserved original assignment
- `docs/design-system.md` — tokens, typography, layout and component rules
- `docs/architecture.md` — stack, file structure, data contracts, deployment runbook
- `docs/acceptance-criteria.md` — concrete pass conditions per scope
- `docs/testing.md` — test plan, commands, matrices
- `docs/project-tracking.md` — 14-scope register, milestones and remote issue state
- `docs/submission-pr.md` — prepared upstream submission, evidence and blockers
- `done.md`, `findings.md` — status/evidence and provenance/decision record
