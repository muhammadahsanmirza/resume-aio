export type CVCategory = "frontend" | "backend" | "fullstack" | "custom";
export type CVLayout = "single" | "sidebar-left" | "sidebar-right";

// Expanded to support any Google Font name
export type CVFontFamily = string;

export type TextAlign = "left" | "center" | "right" | "justify";
export type HeadingStyle = "uppercase" | "titlecase" | "normal";
export type SkillDisplayMode = "inline" | "columns" | "tags" | "bars";

export type SectionType =
  | "personalInfo"
  | "links"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages"
  | "custom";

export type TemplateType = "classic" | "minimal" | "modern" | "professional" | "compact" | "executive";
export type SpacingMode = "auto" | "manual";

export type LinkPlatform =
  | "linkedin"
  | "github"
  | "portfolio"
  | "website"
  | "twitter"
  | "custom";

export type Proficiency =
  | "native"
  | "fluent"
  | "advanced"
  | "intermediate"
  | "beginner";

export interface CVTheme {
  fontFamily: CVFontFamily;
  headingColor: string;  // hex — section titles + divider border
  accentColor: string;   // hex — name, links, key highlights
  bodyColor: string;     // hex — regular paragraph text
  baseFontSize: number;  // 9–13 px, body text; headings scale from this
  lineHeight: number;    // 1.2–2.0
  // Alignment & heading controls
  headerTextAlign: TextAlign;
  bodyTextAlign: TextAlign;
  headingStyle: HeadingStyle;
  // Skill display
  skillDisplayMode: SkillDisplayMode;
  // Sidebar customization
  sidebarColor: string;  // hex — sidebar background color
  sidebarWidth: number;  // px — sidebar width (180-280)
}

// Per-section theme overrides (merged on top of global theme)
export type SectionThemeOverrides = Partial<Record<SectionType, Partial<CVTheme>>>;

export interface PersonalInfo {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
}

export interface Link {
  id: string;
  platform: LinkPlatform;
  label: string;
  url: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  location: string;
  current: boolean;
  description: string; // HTML created by rich text editor
  bullets: string[]; // legacy, stored as HTML strings
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  gpa: string;
  details: string;
}

export interface SkillGroup {
  id: string;
  name: string;
  skills: string[];
  description?: string; // optional rich text description for the group
}

export interface Project {
  id: string;
  title: string;
  description: string; // HTML
  technologies: string[];
  link: string;
  bullets: string[]; // stored as HTML strings
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialUrl: string;
}

export interface Language {
  id: string;
  name: string;
  proficiency: Proficiency;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  description: string; // HTML
}

export interface CustomSection {
  id: string;
  title: string;
  items: CustomSectionItem[];
}

export interface SpacingConfig {
  sectionGap: number;
  lineHeight: number;
  itemGap: number;
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
}

export interface CVDocument {
  id: string;
  name: string;
  category: CVCategory;
  createdAt: string;
  updatedAt: string;
  template: TemplateType;
  spacingMode: SpacingMode;
  spacingConfig: SpacingConfig;
  sectionOrder: SectionType[];
  // Layout
  layout: CVLayout;
  sidebarSections: SectionType[];
  // Theme
  theme: CVTheme;
  sectionThemeOverrides: SectionThemeOverrides;
  // Content
  personalInfo: PersonalInfo;
  links: Link[];
  summary: string; // HTML
  experience: Experience[];
  education: Education[];
  skillGroups: SkillGroup[];
  projects: Project[];
  certifications: Certification[];
  languages: Language[];
  customSections: CustomSection[];
}

// The content fields stored in cv_data JSONB (everything except id/name/category/timestamps)
export type CVData = Omit<CVDocument, "id" | "name" | "category" | "createdAt" | "updatedAt">;

export interface CVListItem {
  id: string;
  name: string;
  category: CVCategory;
  updatedAt: string;
  createdAt?: string;
  versionCount: number;
  isPublished: boolean;
  slug: string | null;
}

export interface CVVersion {
  id: string;
  cvId: string;
  userId: string;
  versionName: string;
  versionNumber: number;
  cvData: CVData;
  createdAt: string;
}

export interface CVShare {
  id: string;
  cvId: string;
  userId: string;
  slug: string;
  isPublished: boolean;
  allowPdfDownload: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Profile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
}
