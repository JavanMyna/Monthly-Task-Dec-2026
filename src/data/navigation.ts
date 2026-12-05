export type SectionId =
  | "home"
  | "profile"
  | "projects"
  | "toolbox"
  | "changelog"
  | "connect";
export interface NavigationItem {
  id: SectionId;
  label: string;
  path: string;
}
export const navigation: readonly NavigationItem[] = [
  { id: "home", label: "Home", path: "~/home" },
  { id: "profile", label: "About", path: "~/profile" },
  { id: "projects", label: "Projects", path: "~/projects" },
  { id: "toolbox", label: "Toolbox", path: "~/toolbox" },
  { id: "changelog", label: "Timeline", path: "~/changelog" },
  { id: "connect", label: "Contact", path: "~/connect" },
];
