# mynarcOS — Design System

Status: **implemented and visually verified 2026-12-05.** Both palettes, layout shells and the workbench shipped; the selected captures in `docs/screenshots/` and the full 12-case matrix were inspected. Automated results and residual limits are in `docs/testing.md`.

## 1. Identity and principles

mynarcOS presents a developer's **workbench**, not a dashboard or résumé template. The public surface is a workspace: system bar, path-style navigation, a desk scene, technical rules and a status bar. Every creative element must stay subordinate to readable content.

Principles:

1. Content first: all essential copy exists in initial HTML without JS.
2. One coherent material world: warm wood, quiet paper/metal, single upper-left light.
3. Honest system metaphor: "Workspace ready" and a real local clock, never fake uptime or backend activity.
4. Restraint: one accent family (red), no neon/glass, no motion loops.
5. Accessibility is structural: focus, contrast, 44px targets, no hidden essential copy.

## 2. Color tokens

Light text goes on filled red CTAs; small red body copy is not used on dark surfaces. Decorative borders carry no control affordance; interactive borders/focus use the stronger tokens.

| Role | Dark | Light |
| --- | --- | --- |
| Background | `#100E10` | `#F5EFE5` |
| Secondary background | `#161215` | `#EEE4D7` |
| Raised surface | `#25191C` | `#FFFAF2` |
| Primary text | `#F7EEE5` | `#292326` |
| Secondary text | `#B9A2A1` | `#685A59` |
| Brand red / filled CTA | `#D11A1A` | `#9F252B` |
| Text accent / focus | `#F07570` | `#7F1E23` |
| Decorative border | `#563034` | `#CBB8AD` |
| Interactive border | `#A4777B` | `#8A7169` |
| Success | `#97B79A` | `#2C6847` |

Illustration face shades derive from the same material palette (warm wood, paper, metal, red accent), not unrelated UI accent colors. Calculated contrast across every surface passes: all text pairs ≥4.5:1 (dark minimum 6.06; light minimum 5.23) and functional interactive borders ≥3:1 (dark 4.46; light 3.60). CTA text on filled red is 5.11 dark / 7.13 light. Decorative borders carry no control affordance and no contrast claim.

## 3. Typography

| Use | Family | Size/behavior |
| --- | --- | --- |
| Large headings / hero | Space Grotesk Variable | hero `clamp`, roughly 40–72px |
| Body | Inter Variable | 16px minimum, 1.6 line height |
| Paths, metadata, labels | JetBrains Mono Variable | 12px minimum |
| Short brand/version accents | Press Start 2P | 12px minimum only |

- Latin-only `@font-face` entries use verified package assets:
  - `@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2`
  - `@fontsource-variable/inter/files/inter-latin-wght-normal.woff2`
  - `@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2`
  - `@fontsource/press-start-2p/latin-400.css` imported normally
- The variable packages do **not** expose `latin.css`; do not reference that entry.
- `font-display: swap`; preload only Inter and heading WOFF2 with system fallbacks.
- No pixel fonts for paragraphs. Headings scale with `clamp`.
- Preserve font license notices.

## 4. Space, shape, borders

- Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96px.
- Radii: 4 / 8 / 12px. Technical rules are 1px.
- Restrained grid background behind hero/workspace only.
- Status dots always carry text labels; color is never the sole carrier.
- Section headings numbered in actual document order (01–06).
- Scanlines only inside the SVG scene, never over body text.

## 5. Layout shell

Single document scroll; no nested viewport scroll panes.

| Range | Behavior |
| --- | --- |
| ≥1024px | Sticky 48px top system bar; fixed 184px navigation rail below it; main content offset accordingly, max-width 1280px; 28px bottom status bar with reserved bottom padding |
| 768–1023px | Compact wrapping horizontal navigation below the header |
| <768px | Sticky compact header; native `<details>` navigation in flow; stacked content; static (non-obstructive) bottom status |

- Safe-area padding and correct `scroll-margin-top` for anchored sections under the sticky bar.
- Hero desktop split roughly 46% copy / 54% workbench; below 1024px copy then scene.
- Real name and CTAs readable at 360px.

## 6. Navigation contract

| Label | Path | href |
| --- | --- | --- |
| Home | `~/home` | `#home` |
| About | `~/profile` | `#profile` |
| Projects | `~/projects` | `#projects` |
| Toolbox | `~/toolbox` | `#toolbox` |
| Timeline | `~/changelog` | `#changelog` |
| Contact | `~/connect` | `#connect` |

- Native anchors own history/direct links; no JS routing.
- `src/scripts/navigation.ts` closes mobile `<details>` after activation/Escape and uses IntersectionObserver to set exactly one `aria-current='location'` plus status-path updates, without rewriting history during ordinary scrolling.
- Skip link to `#main-content`; one semantic `<main>`; coherent headings; visible focus; 44×44px targets.

## 7. Status bar

- Shows truthful **Workspace ready**, `v1.0.0`, current section path, and a `<time>` formatted by `Intl.DateTimeFormat('en-MY', { timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', minute: '2-digit', hour12: false })`.
- `src/scripts/clock.ts` formats immediately and updates once per minute; no seconds polling; no `aria-live` clock announcements.
- Never imply server uptime, analytics or live backend activity.

## 8. Workbench scene

- `src/components/workbench/Workbench.astro` + editable `src/assets/workbench.svg`.
- `viewBox='0 0 960 700'`, reserved `aspect-ratio: 960 / 700` to prevent layout shift; inline SVG (no hero image/base64).
- One desk plane with corners approximately (80,360) → (500,150) → (920,360) → (500,570), visible thickness and four inset posts. The tabletop hides the rear post in this projection. The other three posts share the tabletop axes and connect with recessed rails.
- Consistently projected laptop, notebook, toolbox, jointed lamp and envelope; single upper-left light; warm wood, quiet paper/metal faces; ~2px strokes.
- The red toolbox uses a rectangular footprint on the desk axes, with a lid seam, two front latches, and a raised carry handle. Its artwork fits inside the existing Toolbox control.
- Laptop screen shows a tiny readable code motif, not a fake animated terminal.
- Dark/light material fills via CSS variables shared with the theme contract.
- Named SVG groups per object; five native HTML anchor/button overlays positioned by percentage from viewBox geometry.

Starting overlay rectangles (disjoint; preserve separation when enforcing ≥44px touch regions):

| Object | x | y | w | h | Control | Action |
| --- | --- | --- | --- | --- | --- | --- |
| Laptop | 440 | 180 | 235 | 220 | anchor | View projects → `#projects` |
| Notebook | 255 | 335 | 175 | 115 | anchor | Read about Fredricko → `#profile` |
| Toolbox | 695 | 330 | 160 | 115 | anchor | Explore the toolbox → `#toolbox` |
| Lamp | 190 | 135 | 140 | 180 | button | Dark theme; toggles shared preference, `aria-pressed` true iff dark |
| Envelope | 440 | 470 | 155 | 85 | anchor | Contact Fredricko → `#connect` |

- Keep drawn objects inside their regions; adjust visual polygons, not inconsistent perspective.
- Standard navigation duplicates every object destination; no essential content hidden in the scene.
- Brief labels/annotations, object highlight and visible focus on hover/focus. Coarse pointers see stable labels and one-tap activation.
- CSS `:has()` on the workbench root highlights the SVG group matching the hovered/focused HTML control; no delegated highlighting script or geometry recalculation.
- Hover translation ≤3px, ~150ms feedback, no loops. Reduced motion removes transforms, smooth scroll and transitions.
- Lamp label explanatory: "Desk lamp · theme". Ambient light follows the active theme without dimming readable content or making hotspots undiscoverable.
- JS-only lamp/toggle controls hidden until wiring exists; scene illustration and normal navigation remain useful without JS.

## 9. Theme contract

- Root attributes: `data-theme` (`light`/`dark`), `data-theme-source` (`manual`/`system`), `color-scheme`.
- Storage key **`mynarcos-theme`**, accepted values **`light`/`dark`** only; invalid values behave as no preference; otherwise resolve `prefers-color-scheme`.
- `src/scripts/theme-bootstrap.js` imported as raw text into a synchronous inline head script before CSS/body paint.
- `src/scripts/theme.ts` exports `type Theme = 'light' | 'dark'`, `setTheme(theme: Theme, persist = true): void`, `initThemeControls(): void`.
- Conventional toggle and lamp button both use `[data-theme-toggle]` semantics with identical label/pressed meaning; one delegated listener.
- Manual choices persist; storage failure still toggles in memory; follow OS changes only while source is `system`; handle cross-tab changes and removal/`storage.clear()` using OS preference; never duplicate listeners.
- CSS supports OS preference when JS is disabled and no attribute exists.
- Catch storage access failures only; no uncaught errors.

## 10. Projects and inspector

- Two cards: MytaCatalogue slightly larger preview area; GameFest denser technical emphasis; stack below tablet.
- Card: real preview/caption, name, description, actual role/status, technologies, direct **Repository** and **Live demo** links, **Inspect project**.
- Links never nested inside whole-card links/buttons; external new-tab links use `rel='noopener noreferrer'` and accessible new-tab context.
- `ProjectInspector.astro` server-renders one `<dialog id={'project-' + project.id}>` per card with titlebar, labelled heading, close control, larger preview/caption, overview/purpose, contributions, implementation, technologies, both links.
- Static Astro text only; no runtime `innerHTML`/injected JSON.
- `src/scripts/project-inspector.ts` exports `initProjectInspectors(): void`; binds `[data-project-open]` to matching `showModal()`, stores trigger, unhides JS-only inspect buttons after binding.
- Native modality/focus trapping and Escape; focus close control on open; restore exact trigger after every close; lock background scroll while open and restore.
- Close via explicit button, Escape, and backdrop click only outside dialog rectangle; content/padding clicks do not close.
- `aria-labelledby` + short `aria-describedby` summary, not entire inspector.
- At 360px: fits viewport margins, wrapping title, reachable close, content scrolls within `max-height: calc(100dvh - 32px)`.
- Direct card links remain independent of dialogs and scripts.

## 11. Responsive and accessibility acceptance surfaces

- Required widths: 360, 390, 768, 1024, 1440, 1920; height 900 (844 for phone), both themes.
- No horizontal overflow (`scrollWidth <= clientWidth + 1`), no obscured controls/clipped dialogs, no obstructive fixed bars.
- Keyboard order, hover/focus states, touch targets and both palettes manually inspected.
- axe (WCAG 2.0/2.1/2.2 A/AA tags) on both themes, open mobile nav and open inspector; automated axe is not a WCAG certification.

## 12. Metadata and brand assets

- Title **mynarcOS — Fredricko Emmory Pinso | The Builder's Workbench**; description naming USM Intelligent Computing and practical/creative software.
- Original `public/favicon.svg`.
- Original 1200×630 `src/assets/social-card.svg`, converted once with Sharp to `public/assets/social-card.png` with no metadata.
- Open Graph/Twitter summary-large-image; optional `PUBLIC_SITE_URL` HTTPS origin sets `site`, canonical and absolute OG URLs only when confirmed; otherwise omit canonical/absolute URL fields.
- No analytics or embeds.

## v1.1 Visual Polish

This appendix supersedes only the listed visual details; original release records remain above.

- Signature: white 32×32 tile; black chevron `M17 8 7 16 17 24`, 3-unit round stroke, dot `(24,24)` radius 2.5. The favicon and decorative 16×16 footer tile share this geometry. Header branding, `v1.0.0` and clock stay unchanged.
- One tagline, in the hero: **Curious by default. Built with intention.** Sentence spans wrap in normal flow; 12px/1.8 Mono, muted, 32px top margin (24px below 1024px). The duplicate sidebar tagline and all redundant dots are removed, following the owner’s execution adjustment.
- Workspace ready alone has an 8px static physical LED: radial bright core, green body, dark rim and restrained inset/outer shadow. Local dark rim/body/core/glow: `#176b35` / `#39ff68` / `#eaffef` / 28% green; light: `#24753e` / `#24d64f` / `#effff2` / 16% green. No animation or transition; global success colors unchanged.
- Complete Toolbox, envelope and decorative red Coffee mug move upper-left by `(-48,-32)`, `(-24,-28)` and `(-24,-20)` SVG units. Outer translation groups keep hover/reduced-motion transforms independent. Toolbox control: `(675,300,160,120)`; envelope: `(416,450,160,90)`, within the unchanged 960×700 scene. Five controls remain; Coffee is not interactive.
  At scene widths ≤368px, Contact’s left edge is `44.7917%`, aligned with the notebook’s right edge. Its 44px minimum height otherwise extends into Contact at 360/390px viewports. This compact-only correction preserves the desktop rectangle, art center alignment and strict non-overlap checks.
- Contact icons: pinned Tabler GitHub/LinkedIn filled and Gmail outline paths, `currentColor`, 20×20, 12px label gap, decorative hidden/focus-disabled SVGs. Labels and destinations remain the source of meaning. MIT notice: [Tabler attribution](asset-licenses/tabler-icons.txt).
- Document/OG/Twitter title: `mynarcOS: Fredricko Emmory Pinso | The Builder's Workbench`. No version bump or metadata-origin change.
- Production About remains portrait-free. [Option A](visual-alternatives/issue-03-profile/option-a.html) preserves the composition; [Option B](visual-alternatives/issue-03-profile/option-b.html) is an isolated identity-card mockup. Both contain identical final biography/facts. B adds recognition potential but extra visual weight, crop decisions and asset maintenance; A is recommended until owner approval. Neither study ships through Astro.
