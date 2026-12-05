export interface TimelineEntry {
  dateLabel: string;
  version: string;
  title: string;
  description: string;
  sourceUrl: string;
}
const creative =
  "https://github.com/JavanMyna/myta-catalogue/blob/main/script.js";
const resume = "https://github.com/JavanMyna/portfolio/blob/main/index.html";
export const timeline: readonly TimelineEntry[] = [
  {
    dateLabel: "2020",
    version: "v0.1",
    title: "A first line of Python",
    description: "An early exploration of what code could do.",
    sourceUrl: creative,
  },
  {
    dateLabel: "2023–2024",
    version: "v0.2",
    title: "Another kind of language",
    description: "Self-taught guitar, music, and composition.",
    sourceUrl: creative,
  },
  {
    dateLabel: "2025/2026",
    version: "v0.3",
    title: "Life Science",
    description: "Matriculation at Kolej Matrikulasi Labuan.",
    sourceUrl: resume,
  },
  {
    dateLabel: "March 2026",
    version: "v0.4",
    title: "Choosing computing",
    description: "A new direction, driven by curiosity.",
    sourceUrl: creative,
  },
  {
    dateLabel: "May–June 2026",
    version: "v0.5",
    title: "From Python to the browser",
    description: "Learning Python, then HTML, CSS, and JavaScript.",
    sourceUrl: creative,
  },
  {
    dateLabel: "July 2026",
    version: "v0.6",
    title: "MytaCatalogue",
    description: "Turning a personal portfolio into an explorable room.",
    sourceUrl: creative,
  },
  {
    dateLabel: "September 2026",
    version: "v0.7",
    title: "A new workspace at USM",
    description: "Beginning Computer Science in Intelligent Computing.",
    sourceUrl: resume,
  },
  {
    dateLabel: "November 2026",
    version: "v0.8",
    title: "Building with a team",
    description:
      "Collaborative development and maintenance of GameFest TETR.IO Showdown.",
    sourceUrl: "https://github.com/GDGoC-USM/gamefest-tetrio-2026",
  },
];
