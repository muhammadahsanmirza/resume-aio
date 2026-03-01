import React from "react";
import { CVDocument, CVTheme, SectionType, SpacingConfig, TextAlign, HeadingStyle, SkillDisplayMode } from "@/lib/types";
import { DEFAULT_SPACING, DEFAULT_THEME } from "@/lib/defaults";
import { formatDate, getPlatformIcon } from "@/lib/utils";
import { stripHtml } from "@/components/ui/RichTextEditor";
import { cssFontFamily, applyHeadingStyle } from "@/lib/fonts";
import {
  Linkedin,
  Github,
  Briefcase,
  Globe,
  Twitter,
  Link as LinkIcon,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

const ICON_MAP: Record<string, React.ReactNode> = {
  Linkedin: <Linkedin size={13} />,
  Github: <Github size={13} />,
  Briefcase: <Briefcase size={13} />,
  Globe: <Globe size={13} />,
  Twitter: <Twitter size={13} />,
  Link: <LinkIcon size={13} />,
};

interface Props {
  cv: CVDocument;
}

// Resolve theme for a section (global merged with per-section overrides)
function resolveTheme(cv: CVDocument, section?: SectionType): CVTheme {
  const base: CVTheme = { ...DEFAULT_THEME, ...(cv.theme ?? {}) };
  if (!section) return base;
  const override = cv.sectionThemeOverrides?.[section] ?? {};
  return { ...base, ...override };
}

// Render HTML-stored rich text safely
function RichText({ html, style, className }: { html: string; style?: React.CSSProperties; className?: string }) {
  if (!html || !stripHtml(html)) return null;
  return (
    <div
      className={className}
      style={style}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function CVPreview({ cv }: Props) {
  const spacing: SpacingConfig =
    cv.spacingMode === "manual" ? cv.spacingConfig : DEFAULT_SPACING;
  const globalTheme = resolveTheme(cv);
  const template = cv.template ?? "classic";
  const layout = cv.layout ?? "single";
  const sidebarSections = cv.sidebarSections ?? [];
  const headingStyle: HeadingStyle = globalTheme.headingStyle ?? "uppercase";
  const headerAlign: TextAlign = globalTheme.headerTextAlign ?? "center";
  const bodyAlign: TextAlign = globalTheme.bodyTextAlign ?? "left";
  const skillMode: SkillDisplayMode = globalTheme.skillDisplayMode ?? "inline";
  const sidebarColor = globalTheme.sidebarColor ?? "#f3f4f6";
  const sidebarWidth = globalTheme.sidebarWidth ?? 220;

  // Template-specific style overrides
  const isClassicOrProfessional = template === "classic" || template === "professional";
  const isModern = template === "modern";
  const isExecutive = template === "executive";
  const isCompact = template === "compact";
  const isMinimal = template === "minimal";

  const getHeadingText = (text: string): string => applyHeadingStyle(text, headingStyle);

  const getHeadingStyle = (theme: CVTheme): React.CSSProperties => ({
    fontSize: theme.baseFontSize + 2,
    fontWeight: isMinimal ? 500 : "bold",
    color: theme.headingColor,
    textTransform: "none", // we apply heading style manually
    letterSpacing: headingStyle === "uppercase" ? "0.05em" : undefined,
    borderBottom: isModern ? `2px solid ${theme.headingColor}` : isMinimal ? "none" : `1px solid ${theme.headingColor}`,
    paddingBottom: isMinimal ? "0" : "2px",
    marginBottom: "6px",
    textAlign: bodyAlign,
  });

  const renderSection = (section: SectionType, theme: CVTheme, inSidebar = false) => {
    const fs = inSidebar ? Math.max(theme.baseFontSize - 1, 9) : theme.baseFontSize;
    switch (section) {
      case "personalInfo": return renderPersonalInfo(theme);
      case "links": return cv.links.length > 0 ? renderLinks(theme) : null;
      case "summary": return cv.summary && stripHtml(cv.summary) ? renderSummary(theme, fs) : null;
      case "experience": return cv.experience.length > 0 ? renderExperience(theme, fs) : null;
      case "education": return cv.education.length > 0 ? renderEducation(theme, fs) : null;
      case "skills": return cv.skillGroups.length > 0 ? renderSkills(theme, fs) : null;
      case "projects": return cv.projects.length > 0 ? renderProjects(theme, fs) : null;
      case "certifications": return cv.certifications.length > 0 ? renderCertifications(theme, fs) : null;
      case "languages": return cv.languages.length > 0 ? renderLanguages(theme, fs) : null;
      case "custom": return cv.customSections.length > 0 ? renderCustom(theme, fs) : null;
      default: return null;
    }
  };

  const sectionGap: React.CSSProperties = { marginBottom: `${spacing.sectionGap}px` };
  const itemGap: React.CSSProperties = { marginBottom: `${isCompact ? Math.max(spacing.itemGap - 2, 4) : spacing.itemGap}px` };

  const renderPersonalInfo = (theme: CVTheme) => {
    const { personalInfo } = cv;
    if (!personalInfo.fullName && !personalInfo.title) return null;

    const nameSize = isCompact ? theme.baseFontSize + 8 : isExecutive ? theme.baseFontSize + 14 : theme.baseFontSize + 11;

    return (
      <div style={{ ...sectionGap, textAlign: headerAlign }}>
        {personalInfo.fullName && (
          <h1
            style={{
              fontSize: nameSize,
              fontWeight: isMinimal ? 500 : "bold",
              color: theme.accentColor,
              letterSpacing: isClassicOrProfessional ? "0.05em" : isModern ? "0.02em" : undefined,
            }}
          >
            {headingStyle === "uppercase" ? personalInfo.fullName.toUpperCase() : personalInfo.fullName}
          </h1>
        )}
        {personalInfo.title && (
          <p style={{ fontSize: theme.baseFontSize + 1, color: theme.bodyColor, marginTop: 2 }}>
            {personalInfo.title}
          </p>
        )}
        <div className="flex items-center gap-4 flex-wrap" style={{ marginTop: 6, justifyContent: headerAlign === "center" ? "center" : headerAlign === "right" ? "flex-end" : "flex-start" }}>
          {personalInfo.email && (
            <span className="inline-flex items-center gap-1" style={{ fontSize: theme.baseFontSize, color: theme.bodyColor }}>
              <Mail size={11} />
              {personalInfo.email}
            </span>
          )}
          {personalInfo.phone && (
            <span className="inline-flex items-center gap-1" style={{ fontSize: theme.baseFontSize, color: theme.bodyColor }}>
              <Phone size={11} />
              {personalInfo.phone}
            </span>
          )}
          {personalInfo.location && (
            <span className="inline-flex items-center gap-1" style={{ fontSize: theme.baseFontSize, color: theme.bodyColor }}>
              <MapPin size={11} />
              {personalInfo.location}
            </span>
          )}
        </div>
      </div>
    );
  };

  const renderLinks = (theme: CVTheme) => (
    <div style={sectionGap}>
      <div className="flex items-center gap-4 flex-wrap" style={{ justifyContent: headerAlign === "center" ? "center" : headerAlign === "right" ? "flex-end" : "flex-start" }}>
        {cv.links.map((link) => {
          const iconName = getPlatformIcon(link.platform);
          return (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
              style={{ fontSize: theme.baseFontSize, color: theme.accentColor }}
            >
              {ICON_MAP[iconName] || <LinkIcon size={11} />}
              {link.label || link.url}
            </a>
          );
        })}
      </div>
    </div>
  );

  const renderSummary = (theme: CVTheme, fs: number) => (
    <div style={sectionGap}>
      <div style={getHeadingStyle(theme)}>{getHeadingText("Professional Summary")}</div>
      <RichText
        html={cv.summary}
        style={{ fontSize: fs, color: theme.bodyColor, lineHeight: globalTheme.lineHeight, textAlign: bodyAlign }}
        className="rich-preview"
      />
    </div>
  );

  const renderExperience = (theme: CVTheme, fs: number) => (
    <div style={sectionGap}>
      <div style={getHeadingStyle(theme)}>{getHeadingText("Experience")}</div>
      <div style={{ marginTop: 6 }}>
        {cv.experience.map((exp) => (
          <div key={exp.id} style={itemGap}>
            <div className="flex items-baseline justify-between">
              <span style={{ fontSize: fs + 1, fontWeight: "bold", color: theme.headingColor }}>
                {exp.position}
              </span>
              <span style={{ fontSize: fs - 1, color: theme.bodyColor, whiteSpace: "nowrap" }}>
                {formatDate(exp.startDate)} &ndash;{" "}
                {exp.current ? "Present" : formatDate(exp.endDate)}
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span style={{ fontSize: fs, color: theme.bodyColor, fontStyle: "italic" }}>{exp.company}</span>
              {exp.location && (
                <span style={{ fontSize: fs - 1, color: theme.bodyColor }}>{exp.location}</span>
              )}
            </div>
            {(exp.description && stripHtml(exp.description)) ? (
              <RichText
                html={exp.description}
                style={{ fontSize: fs, color: theme.bodyColor, lineHeight: globalTheme.lineHeight, marginTop: 2, textAlign: bodyAlign }}
                className="rich-preview"
              />
            ) : exp.bullets && exp.bullets.some((b) => stripHtml(b)) ? (
              <ul style={{ marginTop: 2, textAlign: bodyAlign }}>
                {exp.bullets
                  .filter((b) => stripHtml(b))
                  .map((bullet, idx) => (
                    <li
                      key={idx}
                      className="pl-3 relative"
                      style={{ fontSize: fs, color: theme.bodyColor, lineHeight: globalTheme.lineHeight }}
                    >
                      <span className="absolute left-0">&#8226;</span>
                      <span dangerouslySetInnerHTML={{ __html: bullet }} />
                    </li>
                  ))}
              </ul>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );

  const renderEducation = (theme: CVTheme, fs: number) => (
    <div style={sectionGap}>
      <div style={getHeadingStyle(theme)}>{getHeadingText("Education")}</div>
      <div style={{ marginTop: 6 }}>
        {cv.education.map((edu) => (
          <div key={edu.id} style={itemGap}>
            <div className="flex items-baseline justify-between">
              <span style={{ fontSize: fs + 1, fontWeight: "bold", color: theme.headingColor }}>
                {edu.degree} {edu.field && `in ${edu.field}`}
              </span>
              <span style={{ fontSize: fs - 1, color: theme.bodyColor, whiteSpace: "nowrap" }}>
                {formatDate(edu.startDate)} &ndash; {formatDate(edu.endDate)}
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span style={{ fontSize: fs, color: theme.bodyColor, fontStyle: "italic" }}>{edu.institution}</span>
              {edu.gpa && (
                <span style={{ fontSize: fs - 1, color: theme.bodyColor }}>GPA: {edu.gpa}</span>
              )}
            </div>
            {edu.details && (
              <p style={{ fontSize: fs, color: theme.bodyColor, lineHeight: globalTheme.lineHeight, marginTop: 2, textAlign: bodyAlign }}>
                {edu.details}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  // ── Skills with display modes ──────────────────────────────────────────────
  const renderSkills = (theme: CVTheme, fs: number) => {
    if (skillMode === "tags") {
      return (
        <div style={sectionGap}>
          <div style={getHeadingStyle(theme)}>{getHeadingText("Skills")}</div>
          <div style={{ marginTop: 6 }}>
            {cv.skillGroups.map((group) => (
              <div key={group.id} style={{ marginBottom: 6 }}>
                {group.name && (
                  <div style={{ fontSize: fs, fontWeight: "bold", color: theme.headingColor, marginBottom: 4 }}>{group.name}</div>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {group.skills.filter((s) => s.trim()).map((skill, i) => (
                    <span key={i} style={{
                      fontSize: fs - 1,
                      color: theme.headingColor,
                      border: `1px solid ${theme.headingColor}30`,
                      borderRadius: "4px",
                      padding: "1px 8px",
                      backgroundColor: `${theme.headingColor}08`,
                    }}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (skillMode === "columns") {
      return (
        <div style={sectionGap}>
          <div style={getHeadingStyle(theme)}>{getHeadingText("Skills")}</div>
          <div style={{ marginTop: 6, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "4px 16px" }}>
            {cv.skillGroups.map((group) => (
              <div key={group.id} style={{ marginBottom: 4 }}>
                {group.name && (
                  <div style={{ fontSize: fs, fontWeight: "bold", color: theme.headingColor }}>{group.name}</div>
                )}
                {group.skills.filter((s) => s.trim()).map((skill, i) => (
                  <div key={i} style={{ fontSize: fs, color: theme.bodyColor, paddingLeft: 8 }}>• {skill}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (skillMode === "bars") {
      return (
        <div style={sectionGap}>
          <div style={getHeadingStyle(theme)}>{getHeadingText("Skills")}</div>
          <div style={{ marginTop: 6 }}>
            {cv.skillGroups.map((group) => (
              <div key={group.id} style={{ marginBottom: 6 }}>
                {group.name && (
                  <div style={{ fontSize: fs, fontWeight: "bold", color: theme.headingColor, marginBottom: 4 }}>{group.name}</div>
                )}
                {group.skills.filter((s) => s.trim()).map((skill, i) => (
                  <div key={i} style={{ marginBottom: 3, display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: fs - 1, color: theme.bodyColor, minWidth: 80 }}>{skill}</span>
                    <div style={{ flex: 1, height: 6, backgroundColor: `${theme.headingColor}15`, borderRadius: 3 }}>
                      <div style={{ width: `${70 + Math.random() * 25}%`, height: "100%", backgroundColor: theme.headingColor, borderRadius: 3, opacity: 0.7 }} />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Default: inline
    return (
      <div style={sectionGap}>
        <div style={getHeadingStyle(theme)}>{getHeadingText("Skills")}</div>
        <div style={{ marginTop: 6 }}>
          {cv.skillGroups.map((group) => (
            <div key={group.id} style={{ marginBottom: 2 }}>
              <div style={{ fontSize: fs }}>
                {group.name && (
                  <span style={{ fontWeight: "bold", color: theme.headingColor }}>{group.name}: </span>
                )}
                <span style={{ color: theme.bodyColor }}>
                  {group.skills.filter((s) => s.trim()).join(", ")}
                </span>
              </div>
              {group.description && stripHtml(group.description) && (
                <RichText
                  html={group.description}
                  style={{ fontSize: fs, color: theme.bodyColor, lineHeight: globalTheme.lineHeight }}
                  className="rich-preview"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderProjects = (theme: CVTheme, fs: number) => (
    <div style={sectionGap}>
      <div style={getHeadingStyle(theme)}>{getHeadingText("Projects")}</div>
      <div style={{ marginTop: 6 }}>
        {cv.projects.map((proj) => (
          <div key={proj.id} style={itemGap}>
            <div className="flex items-baseline justify-between gap-2">
              <span style={{ fontSize: fs + 1, fontWeight: "bold", color: theme.headingColor }}>
                {proj.title}
              </span>
              {proj.link && (
                <a
                  href={proj.link}
                  className="hover:underline whitespace-nowrap"
                  style={{ fontSize: fs - 1, color: theme.accentColor }}
                >
                  {proj.link}
                </a>
              )}
            </div>
            {proj.technologies.some((t) => t.trim()) && (
              <p style={{ fontSize: fs - 1, color: theme.bodyColor, fontStyle: "italic" }}>
                {proj.technologies.filter((t) => t.trim()).join(", ")}
              </p>
            )}
            {(proj.description && stripHtml(proj.description)) ? (
              <RichText
                html={proj.description}
                style={{ fontSize: fs, color: theme.bodyColor, lineHeight: globalTheme.lineHeight, marginTop: 2, textAlign: bodyAlign }}
                className="rich-preview"
              />
            ) : proj.bullets && proj.bullets.some((b) => stripHtml(b)) ? (
              <ul style={{ marginTop: 2, textAlign: bodyAlign }}>
                {proj.bullets
                  .filter((b) => stripHtml(b))
                  .map((bullet, idx) => (
                    <li
                      key={idx}
                      className="pl-3 relative"
                      style={{ fontSize: fs, color: theme.bodyColor, lineHeight: globalTheme.lineHeight }}
                    >
                      <span className="absolute left-0">&#8226;</span>
                      <span dangerouslySetInnerHTML={{ __html: bullet }} />
                    </li>
                  ))}
              </ul>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );

  const renderCertifications = (theme: CVTheme, fs: number) => (
    <div style={sectionGap}>
      <div style={getHeadingStyle(theme)}>{getHeadingText("Certifications")}</div>
      <div style={{ marginTop: 6 }}>
        {cv.certifications.map((cert) => (
          <div key={cert.id} style={itemGap} className="flex items-baseline justify-between">
            <div>
              <span style={{ fontSize: fs, fontWeight: "bold", color: theme.headingColor }}>{cert.name}</span>
              {cert.issuer && (
                <span style={{ fontSize: fs, color: theme.bodyColor }}> &mdash; {cert.issuer}</span>
              )}
            </div>
            <span style={{ fontSize: fs - 1, color: theme.bodyColor, whiteSpace: "nowrap" }}>
              {formatDate(cert.date)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  const renderLanguages = (theme: CVTheme, fs: number) => (
    <div style={sectionGap}>
      <div style={getHeadingStyle(theme)}>{getHeadingText("Languages")}</div>
      <div className="flex flex-wrap gap-x-4" style={{ marginTop: 6 }}>
        {cv.languages.map((lang) => (
          <span key={lang.id} style={{ fontSize: fs }}>
            <span style={{ fontWeight: "bold", color: theme.headingColor }}>{lang.name}</span>
            {lang.proficiency && (
              <span style={{ color: theme.bodyColor }}>
                {" "}({lang.proficiency.charAt(0).toUpperCase() + lang.proficiency.slice(1)})
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );

  const renderCustom = (theme: CVTheme, fs: number) => (
    <>
      {cv.customSections.map((section) => {
        if (!section.title && section.items.length === 0) return null;
        return (
          <div key={section.id} style={sectionGap}>
            <div style={getHeadingStyle(theme)}>
              {getHeadingText(section.title)}
            </div>
            <div style={{ marginTop: 6 }}>
              {section.items.map((item) => (
                <div key={item.id} style={itemGap}>
                  {item.title && (
                    <span style={{ fontSize: fs, fontWeight: "bold", color: theme.headingColor }}>
                      {item.title}
                    </span>
                  )}
                  {item.description && stripHtml(item.description) && (
                    <RichText
                      html={item.description}
                      style={{ fontSize: fs, color: theme.bodyColor, lineHeight: globalTheme.lineHeight, textAlign: bodyAlign }}
                      className="rich-preview"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );

  const RICH_CSS = `
    .rich-preview p { margin: 0; }
    .rich-preview p + p { margin-top: 3px; }
    .rich-preview ul { margin: 2px 0; padding-left: 16px; list-style: disc; }
    .rich-preview ol { margin: 2px 0; padding-left: 16px; list-style: decimal; }
    .rich-preview li { margin-bottom: 1px; }
    .rich-preview strong { font-weight: bold; }
    .rich-preview em { font-style: italic; }
  `;

  const fontFam = cssFontFamily(globalTheme.fontFamily);

  // ── Single column layout ────────────────────────────────────────────────────
  if (layout === "single") {
    return (
      <div
        id="cv-preview"
        className="bg-white"
        style={{
          width: "794px",
          minHeight: "1123px",
          padding: `${spacing.marginTop}px ${spacing.marginRight}px ${spacing.marginBottom}px ${spacing.marginLeft}px`,
          fontFamily: fontFam,
          lineHeight: globalTheme.lineHeight,
        }}
      >
        <style>{RICH_CSS}</style>
        {cv.sectionOrder.map((section) => {
          const theme = resolveTheme(cv, section);
          return (
            <React.Fragment key={section}>
              {renderSection(section, theme)}
            </React.Fragment>
          );
        })}
      </div>
    );
  }

  // ── Two-column layout (sidebar-left or sidebar-right) ──────────────────────
  const SIDEBAR_W = sidebarWidth;
  const MAIN_W = 794 - SIDEBAR_W;
  const isLeft = layout === "sidebar-left";

  const headerSections = cv.sectionOrder.filter(
    (s) => s === "personalInfo" || s === "links"
  );
  const mainSections = cv.sectionOrder.filter(
    (s) => s !== "personalInfo" && s !== "links" && !sidebarSections.includes(s)
  );

  return (
    <div
      id="cv-preview"
      className="bg-white"
      style={{ width: "794px", minHeight: "1123px", fontFamily: fontFam }}
    >
      <style>{RICH_CSS}</style>

      {/* Full-width header */}
      <div
        style={{
          padding: `${spacing.marginTop}px ${spacing.marginRight}px 12px ${spacing.marginLeft}px`,
        }}
      >
        {headerSections.map((section) => {
          const theme = resolveTheme(cv, section);
          return (
            <React.Fragment key={section}>
              {renderSection(section, theme)}
            </React.Fragment>
          );
        })}
      </div>

      {/* Two columns */}
      <div style={{ display: "flex", flexDirection: isLeft ? "row" : "row-reverse" }}>
        {/* Sidebar */}
        <div
          style={{
            width: SIDEBAR_W,
            minWidth: SIDEBAR_W,
            backgroundColor: sidebarColor,
            padding: "16px 14px",
          }}
        >
          {sidebarSections.map((section) => {
            const theme = resolveTheme(cv, section);
            return (
              <React.Fragment key={section}>
                {renderSection(section, theme, true)}
              </React.Fragment>
            );
          })}
        </div>

        {/* Main column */}
        <div style={{ width: MAIN_W, padding: `8px ${spacing.marginRight}px ${spacing.marginBottom}px ${spacing.marginLeft}px` }}>
          {mainSections.map((section) => {
            const theme = resolveTheme(cv, section);
            return (
              <React.Fragment key={section}>
                {renderSection(section, theme)}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
