import { v4 as uuidv4 } from "uuid";
import {
  CVCategory,
  CVDocument,
  CVTheme,
  SpacingConfig,
  SectionType,
} from "./types";

export const DEFAULT_SPACING: SpacingConfig = {
  sectionGap: 16,
  lineHeight: 1.3,
  itemGap: 8,
  marginTop: 36,
  marginBottom: 36,
  marginLeft: 36,
  marginRight: 36,
};

export const DEFAULT_THEME: CVTheme = {
  fontFamily: "Inter",
  headingColor: "#111827",
  accentColor: "#111827",
  bodyColor: "#374151",
  baseFontSize: 11,
  lineHeight: 1.3,
  headerTextAlign: "center",
  bodyTextAlign: "left",
  headingStyle: "uppercase",
  skillDisplayMode: "inline",
  sidebarColor: "#f3f4f6",
  sidebarWidth: 220,
};

// ── Theme Presets ───────────────────────────────────────────────────────────

export interface ThemePreset {
  id: string;
  name: string;
  theme: CVTheme;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "classic-mono",
    name: "Classic",
    theme: {
      ...DEFAULT_THEME,
      fontFamily: "Inter",
      headingColor: "#111827",
      accentColor: "#111827",
      bodyColor: "#374151",
      headingStyle: "uppercase",
    },
  },
  {
    id: "professional-blue",
    name: "Professional Blue",
    theme: {
      ...DEFAULT_THEME,
      fontFamily: "Roboto",
      headingColor: "#1e40af",
      accentColor: "#1e40af",
      bodyColor: "#334155",
      headingStyle: "uppercase",
      sidebarColor: "#eff6ff",
    },
  },
  {
    id: "modern-teal",
    name: "Modern Teal",
    theme: {
      ...DEFAULT_THEME,
      fontFamily: "Poppins",
      headingColor: "#0d9488",
      accentColor: "#0d9488",
      bodyColor: "#374151",
      headingStyle: "titlecase",
      sidebarColor: "#f0fdfa",
    },
  },
  {
    id: "elegant-serif",
    name: "Elegant Serif",
    theme: {
      ...DEFAULT_THEME,
      fontFamily: "EB Garamond",
      headingColor: "#1c1917",
      accentColor: "#78350f",
      bodyColor: "#292524",
      headingStyle: "titlecase",
      baseFontSize: 11.5,
      lineHeight: 1.4,
      sidebarColor: "#fef3c7",
    },
  },
  {
    id: "clean-minimal",
    name: "Clean Minimal",
    theme: {
      ...DEFAULT_THEME,
      fontFamily: "Outfit",
      headingColor: "#6b7280",
      accentColor: "#374151",
      bodyColor: "#4b5563",
      headingStyle: "normal",
      sidebarColor: "#f9fafb",
    },
  },
  {
    id: "bold-executive",
    name: "Bold Executive",
    theme: {
      ...DEFAULT_THEME,
      fontFamily: "Montserrat",
      headingColor: "#0f172a",
      accentColor: "#7c3aed",
      bodyColor: "#334155",
      headingStyle: "uppercase",
      sidebarColor: "#f5f3ff",
    },
  },
  {
    id: "creative-warm",
    name: "Creative Warm",
    theme: {
      ...DEFAULT_THEME,
      fontFamily: "Nunito",
      headingColor: "#c2410c",
      accentColor: "#ea580c",
      bodyColor: "#44403c",
      headingStyle: "titlecase",
      sidebarColor: "#fff7ed",
    },
  },
  {
    id: "slate-dark",
    name: "Slate Dark",
    theme: {
      ...DEFAULT_THEME,
      fontFamily: "Raleway",
      headingColor: "#1e293b",
      accentColor: "#475569",
      bodyColor: "#334155",
      headingStyle: "uppercase",
      sidebarColor: "#e2e8f0",
    },
  },
];

export const DEFAULT_SECTION_ORDER: SectionType[] = [
  "personalInfo",
  "links",
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "languages",
];

const CATEGORY_SKILLS: Record<CVCategory, { name: string; skills: string[] }[]> = {
  frontend: [
    { name: "Frontend", skills: ["React", "TypeScript", "Next.js", "HTML", "CSS", "Tailwind CSS"] },
    { name: "Tools", skills: ["Git", "VS Code", "Figma", "Webpack", "npm"] },
  ],
  backend: [
    { name: "Backend", skills: ["Node.js", "Python", "Express", "PostgreSQL", "REST APIs"] },
    { name: "Tools", skills: ["Git", "Docker", "AWS", "Linux", "CI/CD"] },
  ],
  fullstack: [
    { name: "Frontend", skills: ["React", "TypeScript", "Next.js", "Tailwind CSS"] },
    { name: "Backend", skills: ["Node.js", "Express", "PostgreSQL", "REST APIs"] },
    { name: "Tools", skills: ["Git", "Docker", "AWS", "CI/CD"] },
  ],
  custom: [],
};

export function createEmptyCV(name: string, category: CVCategory): CVDocument {
  const id = uuidv4();
  const now = new Date().toISOString();
  return {
    id,
    name,
    category,
    createdAt: now,
    updatedAt: now,
    template: "classic",
    spacingMode: "auto",
    spacingConfig: { ...DEFAULT_SPACING },
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    layout: "single",
    sidebarSections: [],
    theme: { ...DEFAULT_THEME },
    sectionThemeOverrides: {},
    personalInfo: {
      fullName: "",
      title: "",
      email: "",
      phone: "",
      location: "",
    },
    links: [],
    summary: "",
    experience: [],
    education: [],
    skillGroups: (CATEGORY_SKILLS[category] || []).map((g) => ({
      id: uuidv4(),
      name: g.name,
      skills: [...g.skills],
    })),
    projects: [],
    certifications: [],
    languages: [],
    customSections: [],
  };
}
