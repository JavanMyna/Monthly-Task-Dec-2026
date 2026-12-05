import type { ImageMetadata } from "astro";
import myta from "../assets/projects/myta-concept.png";
import gamefest from "../assets/projects/gamefest-hero.png";
export interface Project {
  id: string;
  name: string;
  period: string;
  role: string;
  status: string;
  description: string;
  purpose: string;
  contributions: readonly string[];
  implementation: readonly string[];
  technologies: readonly string[];
  repositoryUrl: string;
  liveUrl: string;
  preview: ImageMetadata;
  previewAlt: string;
  previewCaption: string;
  sources: readonly string[];
}
export const projects: readonly Project[] = [
  {
    id: "myta-catalogue",
    name: "MytaCatalogue",
    period: "July 2026",
    role: "Designer & developer",
    status: "Live",
    description:
      "An interactive personal portfolio built around a clickable room, with creative galleries and a Supabase-backed guestbook.",
    purpose:
      "Make personal creative work explorable through physical objects rather than a conventional list.",
    contributions: [
      "Original room and hotspot concept, interface design, and interactions.",
      "Supabase guestbook integration and custom-domain setup.",
      "Brief-first AI-assisted implementation followed by personal review, testing, and debugging.",
    ],
    implementation: [
      "Percentage-positioned object controls and vanilla JavaScript panels.",
      "Supabase / PostgreSQL guestbook with row-level security.",
    ],
    technologies: [
      "HTML",
      "CSS",
      "JavaScript",
      "Supabase",
      "PostgreSQL",
      "GitHub Pages",
    ],
    repositoryUrl: "https://github.com/JavanMyna/myta-catalogue",
    liveUrl: "https://javanmyna.fyi/",
    preview: myta,
    previewAlt:
      "Original hand-drawn mobile and desktop room wireframes with furniture and interface annotations.",
    previewCaption: "Original interface concept sketch · JavanMyna · MIT",
    sources: [
      "https://github.com/JavanMyna/myta-catalogue",
      "https://github.com/JavanMyna/myta-catalogue/blob/main/README.md",
    ],
  },
  {
    id: "gamefest-tetrio",
    name: "GameFest TETR.IO Showdown",
    period: "November 2026",
    role: "Developer & maintainer · team project",
    status: "Event completed · demo online",
    description:
      "A team-built tournament platform for match results, audience predictions, rankings and an administrator-operated Lucky Draw.",
    purpose:
      "Support a live community tournament with shared event state and validated administrator workflows. The event concluded on 28 November 2026.",
    contributions: [
      "Tournament format, participant IDs, and validated roster import.",
      "Prediction locking, privacy-safe profiles, and authentication recovery.",
      "Reduced redundant leaderboard writes, Firebase deployment workflows, and maintenance.",
    ],
    implementation: [
      "Browser ES modules with Firebase-backed event state.",
      "Validated administrator workflows and targeted data updates.",
      "Collaborative development; other contributors’ wheel and statistics work is not claimed here.",
    ],
    technologies: [
      "HTML",
      "CSS",
      "JavaScript",
      "Firebase Authentication",
      "Cloud Firestore",
      "Firebase Hosting",
    ],
    repositoryUrl: "https://github.com/GDGoC-USM/gamefest-tetrio-2026",
    liveUrl: "https://gamefest-tetrio-2026.web.app/",
    preview: gamefest,
    previewAlt:
      "Public GameFest TETR.IO Showdown hero with its tournament title and geometric block artwork.",
    previewCaption: "Public event hero · GameFest team · editorial preview",
    sources: [
      "https://github.com/GDGoC-USM/gamefest-tetrio-2026",
      "https://github.com/GDGoC-USM/gamefest-tetrio-2026/commit/d56d775f16",
      "https://github.com/GDGoC-USM/gamefest-tetrio-2026/commit/f2332e2fbe",
      "https://github.com/GDGoC-USM/gamefest-tetrio-2026/commit/60d148f785",
      "https://github.com/GDGoC-USM/gamefest-tetrio-2026/commit/63cc9e5292",
      "https://github.com/GDGoC-USM/gamefest-tetrio-2026/commit/368b355259",
      "https://github.com/GDGoC-USM/gamefest-tetrio-2026/commit/d703e0d276",
      "https://github.com/GDGoC-USM/gamefest-tetrio-2026/commit/ca7882094b",
    ],
  },
];
