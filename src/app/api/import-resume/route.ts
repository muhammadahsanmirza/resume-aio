import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";

// ── Types ────────────────────────────────────────────────────────────────────

export interface ParsedPersonalInfo {
  fullName?: string;
  title?: string;
  email?: string;
  phone?: string;
  location?: string;
}

export interface ParsedLink {
  platform: "linkedin" | "github" | "portfolio" | "website" | "twitter" | "custom";
  label: string;
  url: string;
}

export interface ParsedExperience {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  location: string;
  current: boolean;
  bullets: string[];
}

export interface ParsedEducation {
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  gpa: string;
  details: string;
}

export interface ParsedSkillGroup {
  name: string;
  skills: string[];
}

export interface ParsedProject {
  title: string;
  description: string;
  technologies: string[];
  link: string;
  bullets: string[];
}

export interface ParsedCertification {
  name: string;
  issuer: string;
  date: string;
  credentialUrl: string;
}

export interface ParsedLanguage {
  name: string;
  proficiency: "native" | "fluent" | "advanced" | "intermediate" | "beginner";
}

export interface ParsedResumeData {
  personalInfo?: ParsedPersonalInfo;
  links?: ParsedLink[];
  summary?: string;
  experience?: ParsedExperience[];
  education?: ParsedEducation[];
  skills?: ParsedSkillGroup[];
  projects?: ParsedProject[];
  certifications?: ParsedCertification[];
  languages?: ParsedLanguage[];
  /** Confidence score per section 0–1 (internal only) */
  confidence: Record<string, number>;
}

// ── Section detection keywords ───────────────────────────────────────────────

const SECTION_KEYWORDS: Record<string, RegExp> = {
  summary: /^(summary|profile|objective|professional\s+summary|career\s+objective|about\s+me)$/i,
  experience: /^(experience|work\s+experience|employment|work\s+history|professional\s+experience)$/i,
  education: /^(education|academic|qualifications?|academic\s+background)$/i,
  skills: /^(skills?|technical\s+skills?|competencies|technologies|expertise|core\s+skills?)$/i,
  projects: /^(projects?|personal\s+projects?|key\s+projects?|portfolio)$/i,
  certifications: /^(certifications?|certificates?|licenses?|credentials?|accreditations?)$/i,
  languages: /^(languages?|language\s+skills?)$/i,
};

// ── Regex helpers ─────────────────────────────────────────────────────────────

const EMAIL_RE = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/;
const PHONE_RE = /(\+?\d{1,3}[\s\-.]?)?\(?\d{3}\)?[\s\-.]?\d{3}[\s\-.]?\d{4}/;
const LINKEDIN_RE = /linkedin\.com\/in\/([^\s/,]+)/i;
const GITHUB_RE = /github\.com\/([^\s/,]+)/i;
const URL_RE = /https?:\/\/[^\s,)]+/i;
// Matches: "06/2025 – Present", "Mar 2024 – Feb 2025", "2021 – 2025"
const DATE_RANGE_RE =
  /(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s.]*\d{4}|\d{1,2}\/\d{4}|\d{4})\s*[-–—to]+\s*(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s.]*\d{4}|\d{1,2}\/\d{4}|\d{4}|present|current|now)/i;
const BULLET_RE = /^[\s]*[•\-*▸►●◦▪▶➤➢➣]+\s+/;
const NUMBERED_BULLET_RE = /^\d+\.\s+/;

// Known city/location patterns
const LOCATION_PATTERNS = /\b(islamabad|lahore|karachi|rawalpindi|peshawar|faisalabad|multan|gujranwala|quetta|remote|hybrid|on-?site)\b/i;

// ── Line classifiers ──────────────────────────────────────────────────────────

function isBullet(line: string): boolean {
  return BULLET_RE.test(line) || NUMBERED_BULLET_RE.test(line);
}

function stripBullet(line: string): string {
  return line.replace(BULLET_RE, "").replace(NUMBERED_BULLET_RE, "").trim();
}

function extractDateRange(text: string): { startDate: string; endDate: string; current: boolean } {
  // Try to find MM/YYYY patterns first
  const mmyyyyTokens = text.match(/\d{1,2}\/\d{4}/g) ?? [];
  const yearTokens = text.match(/\b(19|20)\d{2}\b/g) ?? [];
  const isCurrentRole = /present|current|now/i.test(text);

  // Prefer MM/YYYY format for more precise dates
  if (mmyyyyTokens.length >= 1) {
    const toDate = (tok: string) => {
      const [m, y] = tok.split("/");
      return `${y}-${m.padStart(2, "0")}`;
    };
    return {
      startDate: mmyyyyTokens[0] ? toDate(mmyyyyTokens[0]) : "",
      endDate: isCurrentRole ? "" : (mmyyyyTokens[1] ? toDate(mmyyyyTokens[1]) : ""),
      current: isCurrentRole,
    };
  }

  // Fall back to YYYY
  const uniqueYears: string[] = [];
  for (const y of yearTokens) {
    if (!uniqueYears.includes(y)) uniqueYears.push(y);
  }

  return {
    startDate: uniqueYears[0] ?? "",
    endDate: isCurrentRole ? "" : (uniqueYears[1] ?? uniqueYears[0] ?? ""),
    current: isCurrentRole,
  };
}

/**
 * Detect whether a line is a top-level section header.
 */
function detectSectionHeader(
  line: string,
  prevLineWasBlank: boolean,
  currentSection: string
): string | null {
  const clean = line.replace(/[:\-_*•.]+$/, "").trim();
  if (clean.length < 2 || clean.length > 55 || clean.split(/\s+/).length > 5) return null;
  if (isBullet(line)) return null;
  if (EMAIL_RE.test(line) || URL_RE.test(line) || PHONE_RE.test(line)) return null;
  if (DATE_RANGE_RE.test(line)) return null;

  const isAllCaps = clean === clean.toUpperCase() && /[A-Z]/.test(clean);
  const wordCount = clean.split(/\s+/).length;

  for (const [section, re] of Object.entries(SECTION_KEYWORDS)) {
    if (!re.test(clean)) continue;
    if (isAllCaps && wordCount <= 4) return section;
    if (currentSection === "skills") continue;
    if (prevLineWasBlank && wordCount <= 3) return section;
  }
  return null;
}

// ── Text → structured data ────────────────────────────────────────────────────

function parseResumeText(text: string): ParsedResumeData {
  const rawLines = text.split(/\r?\n/).map((l) => l.trimEnd());
  const result: ParsedResumeData = { confidence: {} };

  // ── Personal info from first ~15 non-empty lines ──────────────────────────
  const topLines = rawLines.filter((l) => l.trim()).slice(0, 15);
  const personalInfo: ParsedPersonalInfo = {};

  for (const line of topLines) {
    if (!personalInfo.email) {
      const m = line.match(EMAIL_RE);
      if (m) personalInfo.email = m[0];
    }
    if (!personalInfo.phone) {
      const m = line.match(PHONE_RE);
      if (m) personalInfo.phone = m[0];
    }
    // Extract location from contact line
    if (!personalInfo.location) {
      const locMatch = line.match(LOCATION_PATTERNS);
      if (locMatch) personalInfo.location = locMatch[0];
    }
  }

  // Name: first line that isn't contact info or a known section keyword
  for (const line of rawLines.filter((l) => l.trim())) {
    const t = line.trim();
    if (
      !personalInfo.fullName &&
      t.length > 1 && t.length < 70 &&
      !EMAIL_RE.test(t) && !PHONE_RE.test(t) && !URL_RE.test(t) &&
      !/^\d/.test(t) && !DATE_RANGE_RE.test(t) &&
      !detectSectionHeader(t, true, "preamble")
    ) {
      personalInfo.fullName = t;
      break;
    }
  }

  // Title / job headline: next eligible line after name
  // Handle pipe-separated titles like "Software Engineer | Fullstack Developer"
  let foundName = false;
  for (const line of rawLines.filter((l) => l.trim())) {
    const t = line.trim();
    if (t === personalInfo.fullName) { foundName = true; continue; }
    if (!foundName) continue;
    if (
      !personalInfo.title &&
      t.length > 2 && t.length < 100 &&
      !EMAIL_RE.test(t) && !PHONE_RE.test(t) &&
      !DATE_RANGE_RE.test(t) &&
      !detectSectionHeader(t, true, "preamble")
    ) {
      // Clean up pipe-separated titles (keep them as-is, they're valid)
      // But don't pick up contact info lines
      const looksLikeContact = PHONE_RE.test(t) || EMAIL_RE.test(t);
      if (!looksLikeContact) {
        personalInfo.title = t;
        break;
      }
    }
  }

  result.personalInfo = personalInfo;

  // ── Links ─────────────────────────────────────────────────────────────────
  const links: ParsedLink[] = [];
  const seen = new Set<string>();
  for (const line of rawLines.slice(0, 25)) {
    const liMatch = line.match(LINKEDIN_RE);
    if (liMatch && !seen.has(liMatch[1])) {
      seen.add(liMatch[1]);
      links.push({ platform: "linkedin", label: "LinkedIn", url: `https://linkedin.com/in/${liMatch[1]}` });
    }
    const ghMatch = line.match(GITHUB_RE);
    if (ghMatch && !seen.has(ghMatch[1])) {
      seen.add(ghMatch[1]);
      links.push({ platform: "github", label: "GitHub", url: `https://github.com/${ghMatch[1]}` });
    }
    // Generic URLs (portfolio, website)
    const urlMatches = line.match(/https?:\/\/[^\s,)]+/gi);
    if (urlMatches) {
      for (const url of urlMatches) {
        const lower = url.toLowerCase();
        if (lower.includes("linkedin.com") || lower.includes("github.com")) continue;
        if (lower.includes("supabase") || lower.includes("google")) continue;
        if (!seen.has(url)) {
          seen.add(url);
          const platform = lower.includes("portfolio") ? "portfolio" : "website";
          links.push({ platform, label: platform === "portfolio" ? "Portfolio" : "Website", url });
        }
      }
    }
  }
  if (links.length > 0) result.links = links;

  // ── Segment text into sections (context-aware) ───────────────────────────
  const sections: Record<string, string[]> = {};
  let currentSection = "preamble";
  sections[currentSection] = [];
  let prevBlank = true;

  for (const raw of rawLines) {
    const t = raw.trim();
    if (!t) { prevBlank = true; continue; }

    const detected = detectSectionHeader(t, prevBlank, currentSection);
    if (detected && detected !== currentSection) {
      currentSection = detected;
      sections[currentSection] = sections[currentSection] ?? [];
    } else {
      sections[currentSection] = sections[currentSection] ?? [];
      sections[currentSection].push(t);
    }
    prevBlank = false;
  }

  // ── Summary ───────────────────────────────────────────────────────────────
  if (sections.summary?.length) {
    result.summary = sections.summary.filter((l) => l.length > 0).join(" ");
    result.confidence.summary = 0.8;
  }

  // ── Experience ────────────────────────────────────────────────────────────
  if (sections.experience?.length) {
    result.experience = parseExperience(sections.experience);
    result.confidence.experience = result.experience.length > 0 ? 0.75 : 0.3;
  }

  // ── Education ─────────────────────────────────────────────────────────────
  if (sections.education?.length) {
    result.education = parseEducation(sections.education);
    result.confidence.education = result.education.length > 0 ? 0.75 : 0.3;
  }

  // ── Skills ────────────────────────────────────────────────────────────────
  if (sections.skills?.length) {
    result.skills = parseSkills(sections.skills);
    result.confidence.skills = result.skills.length > 0 ? 0.8 : 0.3;
  }

  // ── Projects ──────────────────────────────────────────────────────────────
  if (sections.projects?.length) {
    result.projects = parseProjects(sections.projects);
    result.confidence.projects = result.projects.length > 0 ? 0.7 : 0.3;
  }

  // ── Certifications ────────────────────────────────────────────────────────
  if (sections.certifications?.length) {
    result.certifications = parseCertifications(sections.certifications);
    result.confidence.certifications = result.certifications.length > 0 ? 0.7 : 0.3;
  }

  // ── Languages ─────────────────────────────────────────────────────────────
  if (sections.languages?.length) {
    result.languages = parseLanguages(sections.languages);
    result.confidence.languages = result.languages.length > 0 ? 0.7 : 0.3;
  }

  result.confidence.personalInfo = personalInfo.fullName ? 0.85 : 0.3;
  result.confidence.links = links.length > 0 ? 0.9 : 0;

  return result;
}

// ── Section parsers ───────────────────────────────────────────────────────────

function emptyExp(): ParsedExperience {
  return { company: "", position: "", startDate: "", endDate: "", current: false, location: "", bullets: [] };
}

// Job title patterns to help distinguish position from company
const JOB_TITLE_RE = /\b(engineer|developer|designer|manager|analyst|architect|lead|senior|junior|intern|director|consultant|coordinator|specialist|administrator|officer|associate|assistant|executive|head|chief|vp|president|founder|co-?founder|full[\s-]?stack|front[\s-]?end|back[\s-]?end|devops|qa|test|support|sales|marketing|product|program|project|scrum|agile|data|ml|ai|security|cloud|systems?|software|web|mobile|ios|android|ui|ux|graphic)\b/i;
const COMPANY_SUFFIXES_RE = /\b(ltd\.?|llc|inc\.?|corp\.?|pvt\.?|limited|gmbh|co\.?|company|technologies|solutions|consulting|services|digital|group|systems|labs?|studio|agency)\b/i;

/**
 * Enhanced experience parser — handles multiple common formats:
 *   Format 1: "Company, Position"  (one line)
 *   Format 2: "Company, Position  MM/YYYY – MM/YYYY | City"  (inline all)
 *   Format 3: "Company Name" → "Position" → "Date | Location"  (multi-line)
 *   Format 4: "Position, Company" (FlowCV style)
 */
function parseExperience(lines: string[]): ParsedExperience[] {
  const entries: ParsedExperience[] = [];
  let cur: ParsedExperience | null = null;

  const pushCur = () => {
    if (cur && (cur.company || cur.position || cur.bullets.length > 0)) {
      entries.push(cur);
    }
    cur = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;

    // ── Bullet ──────────────────────────────────────────────────────────────
    if (isBullet(line)) {
      if (!cur) cur = emptyExp();
      cur.bullets.push(stripBullet(line));
      continue;
    }

    const hasDate = DATE_RANGE_RE.test(line);
    const hasPipe = /\|/.test(line);

    // ── Date + Pipe line: "MM/YYYY – Present | City" ────────────────────────
    if (hasDate && hasPipe) {
      if (!cur) cur = emptyExp();
      const di = extractDateRange(line);
      if (!cur.startDate) {
        cur.startDate = di.startDate;
        cur.endDate = di.endDate;
        cur.current = di.current;
      }
      const loc = line.split("|").pop()?.replace(/\d{4}/g, "").replace(/\d{1,2}\//g, "").replace(/[-–—]/g, "").trim() ?? "";
      if (loc && !cur.location) cur.location = loc;
      continue;
    }

    // ── "Position, date range" or standalone date line ───────────────────────
    if (hasDate && line.split(/\s+/).length <= 10) {
      if (cur) {
        const di = extractDateRange(line);
        if (!cur.startDate) {
          cur.startDate = di.startDate;
          cur.endDate = di.endDate;
          cur.current = di.current;
        }
        // There might be location info here
        const locMatch = line.match(LOCATION_PATTERNS);
        if (locMatch && !cur.location) cur.location = locMatch[0];
      }
      continue;
    }

    // ── "Company, Position" / "Position, Company" line ──────────────────────
    const commaIdx = line.indexOf(",");
    if (commaIdx > 0 && commaIdx < 80 && !EMAIL_RE.test(line) && !hasDate) {
      pushCur();
      const left = line.slice(0, commaIdx).trim();
      let rest = line.slice(commaIdx + 1).trim();

      // Check for inline date on the same line
      const inlineDate = rest.match(DATE_RANGE_RE);
      let di = { startDate: "", endDate: "", current: false };
      let location = "";

      if (inlineDate) {
        const dateStart = rest.indexOf(inlineDate[0]);
        const afterDate = rest.slice(dateStart + inlineDate[0].length).trim();
        rest = rest.slice(0, dateStart).trim();
        di = extractDateRange(inlineDate[0]);
        if (afterDate.includes("|")) {
          location = afterDate.split("|").pop()?.replace(/[-–—]/g, "").trim() ?? "";
        }
        const locMatch = afterDate.match(LOCATION_PATTERNS);
        if (locMatch && !location) location = locMatch[0];
      }

      // Determine which part is company vs position
      // Heuristic: if left has company suffixes, it's company. If left has job title words, it's position.
      const leftIsCompany = COMPANY_SUFFIXES_RE.test(left);
      const leftIsTitle = JOB_TITLE_RE.test(left) && !leftIsCompany;

      if (leftIsTitle) {
        cur = { ...emptyExp(), company: rest, position: left, ...di, location };
      } else {
        cur = { ...emptyExp(), company: left, position: rest, ...di, location };
      }
      continue;
    }

    // ── Short word-only line: could be company/position/location ─────────────
    const words = line.split(/\s+/).length;
    if (words <= 7 && !hasDate && !isBullet(line)) {
      const isCompanyName = COMPANY_SUFFIXES_RE.test(line);
      const isJobTitle = JOB_TITLE_RE.test(line);

      if (!cur) {
        // Start new entry with whatever this is
        cur = emptyExp();
        if (isJobTitle && !isCompanyName) {
          cur.position = line;
        } else {
          cur.company = line;
        }
      } else if (!cur.position && isJobTitle) {
        cur.position = line;
      } else if (!cur.company && isCompanyName) {
        cur.company = line;
      } else if (!cur.position) {
        cur.position = line;
      } else if (!cur.location) {
        const locMatch = line.match(LOCATION_PATTERNS);
        if (locMatch) cur.location = locMatch[0];
      }
      continue;
    }

    // ── Long non-bullet line: append as bullet text ─────────────────────────
    if (cur && line.length > 30) {
      cur.bullets.push(line);
    }
  }

  pushCur();
  return entries.filter((e) => e.company || e.position);
}

/**
 * Enhanced education parser — handles:
 *   "BS Software Engineering,"
 *   "PMAS Arid Agriculture University Rawalpindi"
 *   "11/2021 – 06/2025 | Rawalpindi"
 *   "CGPA: 3.95/4"
 */
function parseEducation(lines: string[]): ParsedEducation[] {
  const entries: ParsedEducation[] = [];
  let cur: ParsedEducation | null = null;

  const DEGREE_RE = /\b(B\.?S\.?|B\.?A\.?|M\.?S\.?|M\.?E\.?|M\.?A\.?|Ph\.?D\.?|Bachelor|Master|Doctor|Associate|Diploma|Certificate|HSSC|SSC|Matric|Inter|MBA|BBA|BCS|MCS|MSc|BSc)\b/i;

  const push = () => {
    if (cur && (cur.institution || cur.degree)) entries.push(cur);
    cur = null;
  };

  for (const line of lines) {
    if (!line.trim()) continue;

    // GPA / marks — attach to current
    const gpaMatch = line.match(/(?:CGPA|GPA)\s*:?\s*([\d.]+(?:\/[\d.]+)?)/i);
    if (gpaMatch && cur) { cur.gpa = gpaMatch[1]; continue; }
    const marksMatch = line.match(/Marks\s*:?\s*([\d.]+%?)/i);
    if (marksMatch && cur) { cur.gpa = marksMatch[1]; continue; }

    // Date line
    if (DATE_RANGE_RE.test(line)) {
      if (cur) {
        const di = extractDateRange(line);
        cur.startDate = di.startDate;
        cur.endDate = di.endDate;
        // Extract location from date line
        if (line.includes("|")) {
          const loc = line.split("|").pop()?.replace(/\d{4}/g, "").replace(/\d{1,2}\//g, "").replace(/[-–—]/g, "").trim() ?? "";
          if (loc && !cur.details) cur.details = loc;
        }
      }
      continue;
    }

    if (isBullet(line)) {
      if (cur) cur.details += (cur.details ? " " : "") + stripBullet(line);
      continue;
    }

    // Check if line contains a degree keyword
    const isDegree = DEGREE_RE.test(line);

    if (isDegree) {
      // If we already have a degree for the current entry, this is a new entry
      if (cur && cur.degree) {
        push();
      }
      if (!cur) {
        cur = { institution: "", degree: "", field: "", startDate: "", endDate: "", gpa: "", details: "" };
      }
      // Clean up trailing commas from degree
      cur.degree = line.replace(/,\s*$/, "").trim();
      continue;
    }

    // Non-degree, non-date line → likely an institution name
    const words = line.split(/\s+/).length;
    if (words <= 16) {
      if (!cur) {
        cur = { institution: line.replace(/,\s*$/, "").trim(), degree: "", field: "", startDate: "", endDate: "", gpa: "", details: "" };
      } else if (!cur.institution) {
        cur.institution = line.replace(/,\s*$/, "").trim();
      } else if (cur.institution && cur.degree) {
        // This must be a new education entry
        push();
        cur = { institution: line.replace(/,\s*$/, "").trim(), degree: "", field: "", startDate: "", endDate: "", gpa: "", details: "" };
      } else {
        // Could be institution for current degree
        cur.institution = line.replace(/,\s*$/, "").trim();
      }
    }
  }

  push();
  return entries.filter((e) => e.institution || e.degree);
}

/**
 * Enhanced skills parser — handles multi-column PDF linearization:
 *   "GroupName: skill1, skill2"
 *   "GroupName" (short, capitalised) → group header
 *   "• skill" / "skill1, skill2, ..." → items
 *
 * Key fix: detect when group headers appear in sequence (multi-column linearization)
 * and group them properly. Also handles "(Intermediate)" proficiency labels.
 */
function parseSkills(lines: string[]): ParsedSkillGroup[] {
  const groups: ParsedSkillGroup[] = [];
  let curGroup: ParsedSkillGroup | null = null;

  const pushGroup = () => {
    if (curGroup && curGroup.skills.length > 0) groups.push(curGroup);
    curGroup = null;
  };

  // Known non-skill group headers that are actually skill categories
  const SKILL_CATEGORY_RE = /^(backend|frontend|databases?|authentication|tools?\s*(and|&)\s*technologies|languages|frameworks?|libraries|devops|cloud|mobile|testing|design|other)\s*$/i;

  for (const line of lines) {
    if (!line.trim()) continue;

    // Strip proficiency labels: "JavaScript (Intermediate)" → "JavaScript"
    const cleanedLine = line.replace(/\s*\([^)]*(?:intermediate|advanced|beginner|expert|proficient|familiar)[^)]*\)/gi, "").trim();

    // "GroupName: skill1, skill2"
    const colonIdx = cleanedLine.indexOf(":");
    if (colonIdx > 0 && colonIdx < 45 && !isBullet(cleanedLine)) {
      const name = cleanedLine.slice(0, colonIdx).trim();
      const skillPart = cleanedLine.slice(colonIdx + 1).trim();
      const skills = skillPart.split(/[,;|]/).map((s) => s.trim()).filter((s) => s.length > 0 && s.length < 50);
      if (skills.length > 0 && name.split(/\s+/).length <= 5) {
        pushGroup();
        curGroup = { name, skills };
        continue;
      }
    }

    // Bullet item → "• skill"
    if (isBullet(cleanedLine)) {
      const skill = stripBullet(cleanedLine).trim();
      if (skill && skill.length < 60) {
        if (!curGroup) curGroup = { name: "Skills", skills: [] };
        // Handle "• skill1, skill2" on one bullet
        if (skill.includes(",")) {
          const items = skill.split(",").map((s) => s.trim()).filter((s) => s.length > 0 && s.length < 50);
          curGroup.skills.push(...items);
        } else {
          curGroup.skills.push(skill);
        }
      }
      continue;
    }

    const words = cleanedLine.split(/\s+/).length;
    const hasComma = cleanedLine.includes(",");

    // Comma-separated list (multiple items on one line)
    if (hasComma) {
      const items = cleanedLine.split(/[,;]/).map((s) => s.trim()).filter((s) => s.length > 0 && s.length < 50);
      if (items.length >= 2) {
        if (!curGroup) curGroup = { name: "Skills", skills: [] };
        curGroup.skills.push(...items);
        continue;
      }
    }

    // Short, capitalised line with no comma → likely a group header
    if (!hasComma && words <= 4 && /^[A-Z]/.test(cleanedLine) && !DATE_RANGE_RE.test(cleanedLine)) {
      if (SKILL_CATEGORY_RE.test(cleanedLine) || words <= 3) {
        pushGroup();
        curGroup = { name: cleanedLine.trim(), skills: [] };
        continue;
      }
    }

    // Single skill on its own line
    if (!hasComma && cleanedLine.length > 0 && cleanedLine.length < 50) {
      if (!curGroup) curGroup = { name: "Skills", skills: [] };
      curGroup.skills.push(cleanedLine.trim());
    }
  }

  pushGroup();
  return groups.filter((g) => g.skills.length > 0);
}

/**
 * Enhanced projects parser — handles:
 *   "Project Title, Tech1, Tech2, ..."
 *   "Enterprise Correspondence Platform, Node.js, React JS, Carbone, Elasticsearch, WebSocket"
 */
function parseProjects(lines: string[]): ParsedProject[] {
  const entries: ParsedProject[] = [];
  let cur: ParsedProject | null = null;

  // Tech keywords to help detect tech-laden title lines
  const TECH_RE = /\b(node\.?js|react|angular|vue|next\.?js|typescript|javascript|python|java|c\+\+|c#|go|rust|ruby|php|swift|kotlin|docker|aws|gcp|azure|kubernetes|graphql|rest\s*api|mongodb|postgresql|mysql|redis|elasticsearch|rabbitmq|kafka|git|webpack|vite|tailwind|css|html|express|fastapi|django|flask|spring|\.net|carbone|solid\.?js|websocket|ms\s*graph)/i;

  for (const line of lines) {
    if (!line.trim()) continue;

    if (isBullet(line)) {
      if (!cur) cur = { title: "", description: "", technologies: [], link: "", bullets: [] };
      const text = stripBullet(line);
      const techMatch = text.match(/^tech(?:nolog(?:y|ies)|stack)?:?\s*(.+)/i);
      if (techMatch) {
        cur.technologies = techMatch[1].split(/[,;]/).map((s) => s.trim()).filter(Boolean);
      } else {
        cur.bullets.push(text);
      }
      continue;
    }

    if (URL_RE.test(line)) {
      const urlMatch = line.match(URL_RE);
      if (urlMatch && cur) cur.link = urlMatch[0];
      continue;
    }

    // New project entry: non-bullet line, possibly "Title, Tech1, Tech2"
    if (cur) entries.push(cur);
    const commaIdx = line.indexOf(",");
    if (commaIdx > 0) {
      const title = line.slice(0, commaIdx).trim();
      const techStr = line.slice(commaIdx + 1).trim();
      const techs = techStr.split(/[,;]/).map((s) => s.trim()).filter((s) => s.length > 0 && s.length < 40);
      // Only treat as techs if at least some match tech keywords
      const hasTech = techs.some((t) => TECH_RE.test(t));
      if (hasTech) {
        cur = { title, description: "", technologies: techs, link: "", bullets: [] };
      } else {
        cur = { title: line.trim(), description: "", technologies: [], link: "", bullets: [] };
      }
    } else {
      cur = { title: line.trim(), description: "", technologies: [], link: "", bullets: [] };
    }
  }

  if (cur) entries.push(cur);
  return entries.filter((p) => p.title);
}

function parseCertifications(lines: string[]): ParsedCertification[] {
  return lines
    .filter((l) => l.trim().length > 3)
    .map((line) => {
      const stripped = isBullet(line) ? stripBullet(line) : line;
      const yearMatches = stripped.match(/\b(19|20)\d{2}\b/g);
      const urlMatch = stripped.match(URL_RE);
      const parts = stripped.split(/[-–|,]/).map((p) => p.trim()).filter(Boolean);
      return {
        name: parts[0] ?? stripped,
        issuer: parts[1] ?? "",
        date: yearMatches?.[0] ?? "",
        credentialUrl: urlMatch?.[0] ?? "",
      };
    })
    .filter((c) => c.name.length > 2);
}

const SPOKEN_LANGUAGES = new Set([
  "english", "french", "spanish", "german", "arabic", "urdu", "hindi",
  "chinese", "mandarin", "cantonese", "japanese", "korean", "portuguese",
  "italian", "russian", "turkish", "persian", "farsi", "dutch", "swedish",
  "norwegian", "danish", "polish", "czech", "hungarian", "romanian",
  "greek", "thai", "vietnamese", "malay", "indonesian", "swahili",
  "punjabi", "bengali", "tamil", "telugu", "marathi", "gujarati",
  "pashto", "sindhi", "balochi", "nepali", "sinhala", "burmese",
  "ukrainian", "catalan", "serbian", "croatian", "slovak", "finnish",
  "hebrew", "amharic", "somali", "zulu", "xhosa", "afrikaans",
]);

function parseLanguages(lines: string[]): ParsedLanguage[] {
  const PROFICIENCY_MAP: Record<string, ParsedLanguage["proficiency"]> = {
    native: "native", bilingual: "native", "mother tongue": "native",
    fluent: "fluent", proficient: "fluent",
    advanced: "advanced", "upper-intermediate": "advanced",
    intermediate: "intermediate", conversational: "intermediate",
    basic: "beginner", beginner: "beginner", elementary: "beginner",
  };

  const results: ParsedLanguage[] = [];

  for (const line of lines) {
    if (!line.trim()) continue;
    const stripped = isBullet(line) ? stripBullet(line) : line;

    const tokens = stripped.split(/[,;]/);
    for (const tok of tokens) {
      const parts = tok.trim().split(/[\s\-–:()|]+/).filter(Boolean);
      const name = parts[0];
      if (!name || name.length > 30) continue;

      if (!SPOKEN_LANGUAGES.has(name.toLowerCase())) continue;

      let proficiency: ParsedLanguage["proficiency"] = "intermediate";
      for (let i = 1; i < parts.length; i++) {
        const key = parts.slice(i).join(" ").toLowerCase().trim();
        if (PROFICIENCY_MAP[key]) { proficiency = PROFICIENCY_MAP[key]; break; }
        if (PROFICIENCY_MAP[parts[i].toLowerCase()]) {
          proficiency = PROFICIENCY_MAP[parts[i].toLowerCase()];
          break;
        }
      }
      results.push({ name, proficiency });
    }
  }

  return results;
}

// ── Route handler ─────────────────────────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const fileName =
      file instanceof File ? file.name.toLowerCase() : "";
    const isPDF = fileName.endsWith(".pdf") || file.type === "application/pdf";
    const isDOCX =
      fileName.endsWith(".docx") ||
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    if (!isPDF && !isDOCX) {
      return NextResponse.json(
        { error: "Only PDF and DOCX files are supported" },
        { status: 400 }
      );
    }

    // 10 MB limit
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size must be under 10 MB" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let text = "";

    if (isPDF) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { PDFParse } = await import("pdf-parse") as any;
      const parser = new PDFParse({ data: buffer });
      const result = await parser.getText() as { text: string };
      text = result.text;
    } else {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    }

    if (!text || text.trim().length < 50) {
      return NextResponse.json(
        { error: "Could not extract text from file. Try a text-based PDF or DOCX." },
        { status: 422 }
      );
    }

    const parsed = parseResumeText(text);

    // Add UUIDs for items that need them
    if (parsed.experience) {
      parsed.experience = parsed.experience.map((e) => ({ ...e, id: uuidv4() } as ParsedExperience & { id: string }));
    }
    if (parsed.education) {
      parsed.education = parsed.education.map((e) => ({ ...e, id: uuidv4() } as ParsedEducation & { id: string }));
    }
    if (parsed.skills) {
      parsed.skills = parsed.skills.map((s) => ({ ...s, id: uuidv4() } as ParsedSkillGroup & { id: string }));
    }
    if (parsed.projects) {
      parsed.projects = parsed.projects.map((p) => ({
        ...p,
        id: uuidv4(),
      } as ParsedProject & { id: string }));
    }
    if (parsed.certifications) {
      parsed.certifications = parsed.certifications.map((c) => ({
        ...c,
        id: uuidv4(),
      } as ParsedCertification & { id: string }));
    }
    if (parsed.languages) {
      parsed.languages = parsed.languages.map((l) => ({
        ...l,
        id: uuidv4(),
      } as ParsedLanguage & { id: string }));
    }
    if (parsed.links) {
      parsed.links = parsed.links.map((l) => ({ ...l, id: uuidv4() } as ParsedLink & { id: string }));
    }

    // Strip confidence from response (internal diagnostic only)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { confidence, ...publicData } = parsed;
    return NextResponse.json({ ...publicData, confidence });
  } catch (err) {
    console.error("import-resume:", err);
    return NextResponse.json({ error: "Failed to parse file" }, { status: 500 });
  }
}
