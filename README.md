# mynarcOS

A professional portfolio for **Fredricko Emmory Pinso / JavanMyna**, a Computer Science (Intelligent Computing) undergraduate at Universiti Sains Malaysia.

The workspace is an ordinary desk you can explore: laptop for projects, notebook for biography, toolbox for tools, envelope for contact, and a lamp that changes the theme.

- **Version** v1.4.2
- **Source and release branch** [feat/mynarcos-portfolio](https://github.com/JavanMyna/Monthly-Task-Dec-2026/tree/feat/mynarcos-portfolio)
- **Live site** [mynarcos.javanmyna.fyi](https://mynarcos.javanmyna.fyi/)

## The workspace

![Workbench in dark mode on desktop](docs/screenshots/v1.3/after/desktop-dark-1440-workbench.webp)

[Mobile workbench in light mode](docs/screenshots/v1.3/after/mobile-light-390-workbench.webp) · [Workbench before-and-after captures](docs/screenshots/v1.3/)

### Features

- Six sections: Home, About, Projects, Toolbox, Timeline, Contact.
- Inline SVG workbench with four inset supports, a red toolbox, and keyboard-accessible object controls.
- Pixel boot screen that waits for short sound effects while music loads in the background. Upon pressing Start, an immersive, nostalgic VHS/VCR startup sequence plays: a retro physical VCR deck draws in a VHS tape labelled **mynarcOS**, accompanied by authentic CRT scanlines, curved tube vignette, horizontal VHS tracking noise sweep, and green phosphor on-screen display (OSD) synchronized with the mechanical audio cue (`insertVCR.mp3`). Once playback stabilizes, the workspace smoothly emerges and transitions into the Zelda background soundtrack. The Sound toggle pauses and resumes playback in place, while `prefers-reduced-motion` cleanly bypasses the cinematic sequence.
- Light and dark themes shared by the lamp and header control; OS defaults, persistence, and cross-tab synchronization.
- The Community section lists CS Society USM and GDGoC USM’s Fullstack Development Department.
- The MytaCatalogue inspector shows its start screen and the room after entry. The second project is the team-built **GameFest TETR.IO Showdown**.
- Native project dialogs with direct repository/demo links, focus restoration, and mobile scrolling.
- Static, readable content without JavaScript; no analytics, backend, contact form, or client framework.
- Self-hosted fonts and responsive AVIF/WebP project previews.
- The footer shows the `<.` text mark, release version, and Malaysian time.

Portrait exploration stays outside the website: [Option A, portrait-free](docs/visual-alternatives/issue-03-profile/option-a.html) and [Option B, identity-card mockup](docs/visual-alternatives/issue-03-profile/option-b.html). Option A is recommended for now; [issue #3](https://github.com/JavanMyna/Monthly-Task-Dec-2026/issues/3) awaits the owner’s decision. No real photograph is included.

## Run locally

Node **26.13.0** is pinned in `.node-version`.

```sh
npm ci
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run check` | Astro and strict TypeScript diagnostics |
| `npm run build` | Static production output in `dist/` |
| `npm run preview` | Preview the built site |
| `npm test` | Focused Chromium/axe browser specs; build first |
| `npm run test:links -- http://127.0.0.1:4321` | Bounded rendered-link audit; preview must be running |
| `npm run test:perf -- http://127.0.0.1:4321` | One-page mobile Lighthouse audit; preview must be running |

For browser tests, first run `npx playwright install chromium`. Test configuration starts one static preview and does not rebuild per case. [Testing evidence and limitations](docs/testing.md) records actual results, browser/environment, screenshots, and measurements; axe is not a WCAG certification.

## Stack

Astro **7.4.14**, Tailwind CSS/Vite plugin **4.3.5**, TypeScript **6.0.3**, and `@lucide/astro` **1.88.0**. Verification uses Astro Check **0.9.12**, Playwright **1.65.2**, axe Playwright **4.14.1**, Lighthouse **13.7.0**, and Sharp **0.35.6**.

Self-hosted Space Grotesk, Inter, JetBrains Mono, and Press Start 2P **5.3.0** provide display, body, utility, and short version accents. Exact dependencies are locked; no server adapter or hydrated application framework is required.

```text
src/
  assets/          Original scene/social SVG and genuine project previews
  components/      Layout, six sections, project UI, workbench
  data/            Typed profile, navigation, projects, skills, timeline
  layouts/         Static document and metadata
  pages/           Single entry page
  scripts/         Boot, audio, theme, navigation, clock, native dialogs
  styles/          Responsive tokens and visual system
public/            Favicon, social image, and existing audio assets
scripts/           Link and Lighthouse audits
tests/e2e/         Portfolio and audio browser regression specs
docs/              Requirements, architecture, evidence, scope register
```

## Cloudflare Pages deployment

The Git-integrated project **already exists**. Do not recreate it or modify hosting, DNS or environment settings for visual polish. The recipe below is historical setup guidance, not observed dashboard configuration.

1. Sign in to Cloudflare → Workers & Pages → Create application → Continue to Pages → Import existing Git repository.
2. Connect GitHub and authorize **only** `JavanMyna/Monthly-Task-Dec-2026`.
3. Name the project `mynarcos-workbench` (fallback: `javanmyna-mynarcos-workbench`).
4. Production branch: `feat/mynarcos-portfolio`; root directory: repository root; preset: Astro.
5. Build command: `npm run build`; output directory: `dist`; build system: v3; environment: `NODE_VERSION=26.13.0`.
6. Inspect the actual assigned HTTPS deployment on mobile and desktop, including themes, navigation, dialogs, and links.
7. Only then set `PUBLIC_SITE_URL` to that confirmed HTTPS origin, rebuild, and verify canonical/Open Graph URLs.

Without `PUBLIC_SITE_URL`, no canonical or invented absolute social URL is emitted. No adapter, functions, account IDs, or tokens belong in this repository. [Architecture and deployment runbook](docs/architecture.md) contains the complete handover.

## Content and credits

- Biography and early timeline use owner-published résumé/MytaCatalogue statements, not independently verified credentials. Current CS Society involvement has a [public society profile](https://cssocietyusm.com/about/fredricko-emmory-pinso/).
- **MytaCatalogue** screenshots were taken from [the project README](https://github.com/JavanMyna/myta-catalogue/blob/main/README.md#screenshots) by JavanMyna. The historical [concept sketch notice](docs/asset-licenses/myta-catalogue.txt) is preserved.
- **GameFest** preview: fresh unauthenticated crop of the public event hero, credited to the GameFest team. Editorial preview only; no software/asset licence grant is implied. No participant records or standalone team assets were imported. Personal contributions are separated from team work.
- Workbench, favicon, and social illustration are original for mynarcOS. Font notices are preserved in [asset licences](docs/asset-licenses/).
- Gmail mark adapted from [gilbarbara’s logo via SVG Repo](https://www.svgrepo.com/svg/353812/google-gmail/).
- Redistribution rights for the intro soundtrack and effects are pending verification, especially `zeldaOST.mp3`.
- The owner-supplied LinkedIn URL is included. Its sign-in wall prevents independent public verification; email is a sourced `mailto`, not a delivery test.

See [findings and source ledger](findings.md). The [original assignment](docs/official-task.md) is preserved verbatim.

## Official-compliance status

| Requirement | Delivery / evidence |
| --- | --- |
| Hero and CTA | Real identity, current studies, Projects and Contact anchors |
| Biography and skills | Factual profile, education/experience/awards, evidence-backed skill groups |
| Two projects | Description, stack, role/status, public repositories, browser-checked demos |
| GitHub / LinkedIn / email | Correct sourced hrefs; LinkedIn independently unverified |
| Public source and clean README | Feature branch in public target fork; local scope register |
| Optimized images | Genuine previews through Astro’s responsive image pipeline |
| HTTPS portfolio deployment | [Observed Pages baseline](https://mynarcos-workbench.pages.dev/); exact v1.1 deployment evidence in [testing](docs/testing.md#v11-visual-polish) |
| Upstream submission PR | **Prepared only:** owner review required; not created |

The [14-scope register](docs/project-tracking.md), [completion report](done.md), and [prepared submission](docs/submission-pr.md) preserve the original release assessment. Seven separate issues track [v1.1 Visual Polish](https://github.com/JavanMyna/Monthly-Task-Dec-2026/issues?q=is%3Aissue+milestone%3A%22v1.1+%E2%80%94+Visual+Polish%22); their current results are recorded separately, without rescoring F1–F14.
