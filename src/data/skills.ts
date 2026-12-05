export interface SkillGroup {
  title: string;
  description: string;
  items: readonly string[];
}
export const skills: readonly SkillGroup[] = [
  {
    title: "Languages",
    description: "The languages I use and am learning.",
    items: ["JavaScript", "Python — basic", "C++ — basic"],
  },
  {
    title: "Frontend",
    description: "Interfaces built close to the browser.",
    items: ["HTML", "CSS", "Vanilla browser JavaScript"],
  },
  {
    title: "Backend & data",
    description: "Services used in my public projects.",
    items: [
      "Supabase / PostgreSQL",
      "Firebase Authentication",
      "Cloud Firestore",
    ],
  },
  {
    title: "Developer tools",
    description: "A brief, a build, and careful review.",
    items: [
      "Git",
      "GitHub",
      "Browser debugging",
      "Brief-first AI-assisted workflow",
    ],
  },
  {
    title: "Deployment",
    description: "Getting static software onto the web.",
    items: ["GitHub Pages", "Cloudflare", "Firebase Hosting"],
  },
  {
    title: "Building with now",
    description:
      "The stack behind this workbench, not a claim of prior expertise.",
    items: ["Astro", "TypeScript", "Tailwind CSS"],
  },
];
