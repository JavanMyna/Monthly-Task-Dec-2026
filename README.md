# mynarcOS

**A developer portfolio designed as an interactive retro workbench.**

Built by **Fredricko Emmory Pinso (JavanMyna)**, a Computer Science (Intelligent Computing) undergraduate at Universiti Sains Malaysia, for the CS Society USM Zynax Technical Department December 2026 monthly task.

[Live website](https://mynarcos.javanmyna.fyi/) · [Source branch](https://github.com/JavanMyna/Monthly-Task-Dec-2026/tree/feat/mynarcos-portfolio) · [MIT License](LICENSE) · **v1.5.0**

## Preview

![Desktop workbench in dark mode (v1.3)](docs/screenshots/v1.3/after/desktop-dark-1440-workbench.webp)

[Light mode on mobile (v1.3)](docs/screenshots/v1.3/after/mobile-light-390-workbench.webp) · [Screenshot archive](docs/screenshots/)

These are historical captures of the workbench, not screenshots of every v1.5.0 control.

## Features

- Six sections: Home, About, Projects, Toolbox, Timeline and Contact.
- An interactive isometric SVG desk: laptop, notebook, toolbox, envelope and lamp act as accessible shortcuts.
- Pixel-art boot screen with short sound-effect loading, background music loading and a VHS/VCR startup animation.
- Persistent light/dark themes with system preference, cross-tab synchronization and a desk lamp shortcut.
- Compact icon-only theme and sound controls in a shared pill, with individual hover/press feedback, accessible labels and tooltips.
- Background music (“Anhedonia” by JavanMyna), sound toggle feedback and an optional reduced-motion experience.
- Hidden coffee cutscene with a temporary, purely cosmetic Coffee Boost.
- Native project inspectors, responsive navigation, keyboard support and a Malaysian-time status clock.
- Static content remains readable without JavaScript; no backend, analytics or hydrated UI framework.

## Featured projects

| Project | Description | Links |
| --- | --- | --- |
| MytaCatalogue | Personal interactive catalogue | [Repository](https://github.com/JavanMyna/myta-catalogue) · [Demo](https://javanmyna.fyi/) |
| GameFest TETR.IO Showdown | Team-built tournament website | [Repository](https://github.com/GDGoC-USM/gamefest-tetrio-2026) · [Demo](https://gamefest-tetrio-2026.web.app/) |

The portfolio distinguishes individual contributions from team work and includes community involvement with CS Society USM and GDGoC USM.

## Tech stack

Astro 7.4.14, TypeScript 6.0.3, Tailwind CSS 4.3.5, Lucide icons, SVG, HTML and CSS. Fonts: Space Grotesk, Inter, JetBrains Mono and Press Start 2P. Testing uses Playwright, axe and Lighthouse. Images are served through Astro's responsive image pipeline using optimized AVIF/WebP where applicable.

## Getting started

Use Node.js **26.13.0**, as pinned in `.node-version`.

```sh
git clone --branch feat/mynarcos-portfolio https://github.com/JavanMyna/Monthly-Task-Dec-2026.git
cd Monthly-Task-Dec-2026
npm ci
npm run dev
```

Open the local URL shown in the terminal.

| Command | Purpose |
| --- | --- |
| `npm run check` | Astro and TypeScript diagnostics |
| `npm run build` | Generate static output in `dist/` |
| `npm run preview` | Preview the production build |
| `npm test` | Browser regression tests; build first |
| `npm run test:links -- http://127.0.0.1:4321` | Link audit against a running preview |
| `npm run test:perf -- http://127.0.0.1:4321` | Mobile Lighthouse audit against a running preview |

Install the browser once with `npx playwright install chromium`. See [testing notes](docs/testing.md) for dated results and limitations. The [coffee cutscene PR](https://github.com/JavanMyna/Monthly-Task-Dec-2026/pull/17) records 92 passing Chromium tests before v1.5.0; the [v1.5.0 PR](https://github.com/JavanMyna/Monthly-Task-Dec-2026/pull/18) records build and desktop/mobile control checks. These are prior reports, not a new full-suite run.

## Project structure

```text
src/
  assets/       Scene illustrations and project previews
  components/   Layout, sections, workbench and UI controls
  data/         Typed portfolio content
  layouts/      Document layout and metadata
  pages/        Site entry point
  scripts/      Audio, theme, navigation, coffee and dialog logic
  styles/       Responsive visual system
public/         Favicon, social image and audio
tests/e2e/      Browser regression tests
scripts/        Link and performance audits
docs/           Assignment, screenshots, architecture and evidence
```

## Deployment

Hosted using Cloudflare Pages, with the public site at [mynarcos.javanmyna.fyi](https://mynarcos.javanmyna.fyi/). The documented production setup is:

| Setting | Value |
| --- | --- |
| Production branch | `feat/mynarcos-portfolio` |
| Framework | Astro |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node version | `26.13.0` |

See the [architecture and deployment runbook](docs/architecture.md) for historical setup details. Set `PUBLIC_SITE_URL` to the confirmed HTTPS origin for absolute canonical and social metadata. No server adapter or secrets are required for the static build.

## Monthly task

The portfolio implements the four required sections (introduction, biography and stack, two projects with repository/demo links, and contact/social links), plus persistent themes, responsive layouts and a custom domain. It intentionally uses email links rather than the optional contact form.

- [Original assignment](docs/official-task.md)
- [Project scope register](docs/project-tracking.md)
- [Submission notes](docs/submission-pr.md)
- [Source and credits ledger](findings.md)

## Credits and license

Original mynarcOS software is available under the [MIT License](LICENSE). This grant does not extend to third-party materials, upstream assignment text, fonts, external logos, project screenshots, or audio whose redistribution rights are not established. Those materials remain subject to their respective rights and notices.

- Workbench, favicon and social illustration: original mynarcOS artwork.
- MytaCatalogue previews: [project README](https://github.com/JavanMyna/myta-catalogue/blob/main/README.md#screenshots), by JavanMyna.
- GameFest preview: attributed editorial screenshot of the team project; no additional license grant is implied.
- Gmail mark: adapted from [gilbarbara via SVG Repo](https://www.svgrepo.com/svg/353812/google-gmail/).
- Fonts and other asset notices: [asset licenses](docs/asset-licenses/).
- Background music: “Anhedonia” by JavanMyna; sound-effect redistribution rights are pending verification.

The owner-supplied LinkedIn link was not independently verified in the earlier audit. No real profile photograph is included; [portrait studies](docs/visual-alternatives/issue-03-profile/) remain separate from the website.
