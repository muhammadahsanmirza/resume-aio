"use client";

import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  Link as PdfLink,
  StyleSheet,
  pdf,
  Font,
} from "@react-pdf/renderer";
import { CVDocument, SectionType, SpacingConfig, CVTheme, HeadingStyle, SkillDisplayMode } from "./types";
import { DEFAULT_SPACING, DEFAULT_THEME } from "./defaults";
import { formatDate } from "./utils";
import { applyHeadingStyle, FONT_REGISTRY, SYSTEM_FONTS } from "./fonts";
import { HtmlToPdf } from "./pdf-html";

// ── PDF Font registration ─────────────────────────────────────────────────────
// Map theme font to @react-pdf/renderer font family

const WEIGHT_MAP: Record<number, "normal" | "bold"> = {
  400: "normal",
  700: "bold",
};

// PDF-safe font map: maps font name → registered family name
// @react-pdf/renderer has limited built-in fonts: Helvetica, Times-Roman, Courier
function getPdfFontFamily(fontName: string): string {
  // System fonts
  const sys = SYSTEM_FONTS.find((f) => f.name === fontName);
  if (sys) return sys.pdfFamily;

  // Google fonts registered via hyphenation API — for now use Helvetica fallback
  // @react-pdf/renderer doesn't support Google Fonts CSS URLs directly,
  // we'd need TTF files hosted. Using Helvetica as universal PDF fallback.
  return "Helvetica";
}

function buildStyles(spacing: SpacingConfig, theme: CVTheme, headingStyle: HeadingStyle) {
  const pdfFont = getPdfFontFamily(theme.fontFamily);
  const pdfBold = pdfFont === "Times-Roman" ? "Times-Bold" : pdfFont === "Courier" ? "Courier-Bold" : `${pdfFont}-Bold`;
  const pdfItalic = pdfFont === "Times-Roman" ? "Times-Italic" : pdfFont === "Courier" ? "Courier-Oblique" : `${pdfFont}-Oblique`;
  const bodyAlign = theme.bodyTextAlign ?? "left";
  const headerAlign = theme.headerTextAlign ?? "center";

  return StyleSheet.create({
    page: {
      paddingTop: spacing.marginTop,
      paddingBottom: spacing.marginBottom,
      paddingLeft: spacing.marginLeft,
      paddingRight: spacing.marginRight,
      fontFamily: pdfFont,
      fontSize: theme.baseFontSize,
      lineHeight: spacing.lineHeight,
      color: theme.bodyColor,
    },
    section: {
      marginBottom: spacing.sectionGap,
    },
    heading: {
      fontSize: theme.baseFontSize + 2,
      fontFamily: pdfBold,
      letterSpacing: headingStyle === "uppercase" ? 1 : 0,
      borderBottomWidth: 1,
      borderBottomColor: theme.headingColor,
      paddingBottom: 2,
      marginBottom: 4,
      color: theme.headingColor,
      textAlign: bodyAlign,
    },
    name: {
      fontSize: theme.baseFontSize + 11,
      fontFamily: pdfBold,
      textAlign: headerAlign,
      letterSpacing: headingStyle === "uppercase" ? 1.5 : 0,
      color: theme.accentColor,
    },
    title: {
      fontSize: theme.baseFontSize + 1,
      textAlign: headerAlign,
      color: theme.bodyColor,
      marginTop: 1,
    },
    contactRow: {
      flexDirection: "row",
      justifyContent: headerAlign === "center" ? "center" : headerAlign === "right" ? "flex-end" : "flex-start",
      gap: 12,
      marginTop: 4,
      flexWrap: "wrap",
    },
    contactItem: {
      fontSize: theme.baseFontSize - 0.5,
      color: theme.bodyColor,
    },
    linkItem: {
      fontSize: theme.baseFontSize - 0.5,
      color: theme.accentColor,
      textDecoration: "none",
    },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "baseline",
    },
    bold: {
      fontFamily: pdfBold,
      fontSize: theme.baseFontSize + 0.5,
      color: theme.headingColor,
    },
    italic: {
      fontFamily: pdfItalic,
      fontSize: theme.baseFontSize,
      color: theme.bodyColor,
    },
    small: {
      fontSize: theme.baseFontSize - 1,
      color: theme.bodyColor,
    },
    bodyText: {
      fontSize: theme.baseFontSize,
      color: theme.bodyColor,
      textAlign: bodyAlign,
    },
    bulletItem: {
      flexDirection: "row",
      paddingLeft: 8,
      marginBottom: 1,
    },
    bullet: {
      width: 8,
      fontSize: theme.baseFontSize,
      color: theme.bodyColor,
    },
    bulletText: {
      flex: 1,
      fontSize: theme.baseFontSize,
      color: theme.bodyColor,
      textAlign: bodyAlign,
    },
    item: {
      marginBottom: spacing.itemGap,
    },
    skillRow: {
      fontSize: theme.baseFontSize,
      marginBottom: 2,
    },
    skillLabel: {
      fontFamily: pdfBold,
      fontSize: theme.baseFontSize,
      color: theme.headingColor,
    },
    langRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 16,
      marginTop: 2,
    },
  });
}

function CVPdfDocument({ cv }: { cv: CVDocument }) {
  const spacing =
    cv.spacingMode === "manual" ? cv.spacingConfig : DEFAULT_SPACING;
  const theme: CVTheme = { ...DEFAULT_THEME, ...(cv.theme ?? {}) };
  const headingStyle: HeadingStyle = theme.headingStyle ?? "uppercase";
  const s = buildStyles(spacing, theme, headingStyle);

  const getHeadingText = (text: string) => applyHeadingStyle(text, headingStyle);

  const renderPersonalInfo = () => {
    const { personalInfo } = cv;
    if (!personalInfo.fullName && !personalInfo.title) return null;
    return (
      <View style={s.section}>
        {personalInfo.fullName && (
          <Text style={s.name}>
            {headingStyle === "uppercase" ? personalInfo.fullName.toUpperCase() : personalInfo.fullName}
          </Text>
        )}
        {personalInfo.title && (
          <Text style={s.title}>{personalInfo.title}</Text>
        )}
        <View style={s.contactRow}>
          {personalInfo.email && (
            <Text style={s.contactItem}>{personalInfo.email}</Text>
          )}
          {personalInfo.phone && (
            <Text style={s.contactItem}>{personalInfo.phone}</Text>
          )}
          {personalInfo.location && (
            <Text style={s.contactItem}>{personalInfo.location}</Text>
          )}
        </View>
      </View>
    );
  };

  const renderLinks = () => {
    if (cv.links.length === 0) return null;
    return (
      <View style={[s.section, { flexDirection: "row", justifyContent: "center", gap: 12, flexWrap: "wrap" }]}>
        {cv.links.map((link) => (
          <PdfLink key={link.id} src={link.url} style={s.linkItem}>
            {link.label || link.url}
          </PdfLink>
        ))}
      </View>
    );
  };

  const renderSummary = () => {
    if (!cv.summary) return null;
    return (
      <View style={s.section}>
        <Text style={s.heading}>{getHeadingText("Professional Summary")}</Text>
        <Text style={s.bodyText}>{cv.summary}</Text>
      </View>
    );
  };

  const renderExperience = () => {
    if (cv.experience.length === 0) return null;
    return (
      <View style={s.section}>
        <Text style={s.heading}>{getHeadingText("Experience")}</Text>
        {cv.experience.map((exp) => (
          <View key={exp.id} style={s.item}>
            <View style={s.row}>
              <Text style={s.bold}>{exp.position}</Text>
              <Text style={s.small}>
                {formatDate(exp.startDate)} – {exp.current ? "Present" : formatDate(exp.endDate)}
              </Text>
            </View>
            <View style={s.row}>
              <Text style={s.italic}>{exp.company}</Text>
              {exp.location ? <Text style={s.small}>{exp.location}</Text> : null}
            </View>
            
            {/* Unified Rich Text Description Output */}
            <HtmlToPdf 
              html={exp.description || (exp.bullets && exp.bullets.length > 0 ? "<ul><li>" + exp.bullets.join("</li><li>") + "</li></ul>" : "")} 
              styles={s as any} 
            />
          </View>
        ))}
      </View>
    );
  };

  const renderEducation = () => {
    if (cv.education.length === 0) return null;
    return (
      <View style={s.section}>
        <Text style={s.heading}>{getHeadingText("Education")}</Text>
        {cv.education.map((edu) => (
          <View key={edu.id} style={s.item}>
            <View style={s.row}>
              <Text style={s.bold}>
                {edu.degree} {edu.field ? `in ${edu.field}` : ""}
              </Text>
              <Text style={s.small}>
                {formatDate(edu.startDate)} – {formatDate(edu.endDate)}
              </Text>
            </View>
            <View style={s.row}>
              <Text style={s.italic}>{edu.institution}</Text>
              {edu.gpa ? <Text style={s.small}>GPA: {edu.gpa}</Text> : null}
            </View>
            {edu.details ? <Text style={s.bodyText}>{edu.details}</Text> : null}
          </View>
        ))}
      </View>
    );
  };

  const renderSkills = () => {
    if (cv.skillGroups.length === 0) return null;
    return (
      <View style={s.section}>
        <Text style={s.heading}>{getHeadingText("Skills")}</Text>
        {cv.skillGroups.map((group) => (
          <View key={group.id} style={s.skillRow}>
            <Text>
              {group.name ? (
                <Text style={s.skillLabel}>{group.name}: </Text>
              ) : null}
              <Text style={s.bodyText}>
                {group.skills.filter((sk) => sk.trim()).join(", ")}
              </Text>
            </Text>
          </View>
        ))}
      </View>
    );
  };

  const renderProjects = () => {
    if (cv.projects.length === 0) return null;
    return (
      <View style={s.section}>
        <Text style={s.heading}>{getHeadingText("Projects")}</Text>
        {cv.projects.map((proj) => (
          <View key={proj.id} style={s.item}>
            <View style={s.row}>
              <Text style={s.bold}>{proj.title}</Text>
              {proj.link ? (
                <PdfLink src={proj.link} style={[s.small, { color: theme.accentColor }]}>
                  {proj.link}
                </PdfLink>
              ) : null}
            </View>
            {proj.technologies.some((t) => t.trim()) && (
              <Text style={s.italic}>
                {proj.technologies.filter((t) => t.trim()).join(", ")}
              </Text>
            )}
            
            {/* Unified Rich Text Description Output */}
            <HtmlToPdf 
              html={proj.description || (proj.bullets && proj.bullets.length > 0 ? "<ul><li>" + proj.bullets.join("</li><li>") + "</li></ul>" : "")} 
              styles={s as any} 
            />
          </View>
        ))}
      </View>
    );
  };

  const renderCertifications = () => {
    if (cv.certifications.length === 0) return null;
    return (
      <View style={s.section}>
        <Text style={s.heading}>{getHeadingText("Certifications")}</Text>
        {cv.certifications.map((cert) => (
          <View key={cert.id} style={[s.item, s.row]}>
            <Text>
              <Text style={s.bold}>{cert.name}</Text>
              {cert.issuer ? (
                <Text style={s.bodyText}> — {cert.issuer}</Text>
              ) : null}
            </Text>
            <Text style={s.small}>{formatDate(cert.date)}</Text>
          </View>
        ))}
      </View>
    );
  };

  const renderLanguages = () => {
    if (cv.languages.length === 0) return null;
    return (
      <View style={s.section}>
        <Text style={s.heading}>{getHeadingText("Languages")}</Text>
        <View style={s.langRow}>
          {cv.languages.map((lang) => (
            <Text key={lang.id} style={s.bodyText}>
              <Text style={s.skillLabel}>{lang.name}</Text>
              {lang.proficiency
                ? ` (${lang.proficiency.charAt(0).toUpperCase() + lang.proficiency.slice(1)})`
                : ""}
            </Text>
          ))}
        </View>
      </View>
    );
  };

  const renderCustom = () => {
    return cv.customSections
      .filter((sec) => sec.title || sec.items.length > 0)
      .map((section) => (
        <View key={section.id} style={s.section}>
          <Text style={s.heading}>
            {getHeadingText(section.title)}
          </Text>
          {section.items.map((item) => (
            <View key={item.id} style={s.item}>
              {item.title && <Text style={s.bold}>{item.title}</Text>}
              {item.description && (
                <Text style={s.bodyText}>{item.description}</Text>
              )}
            </View>
          ))}
        </View>
      ));
  };

  const sectionRenderers: Record<SectionType, () => React.ReactNode> = {
    personalInfo: renderPersonalInfo,
    links: renderLinks,
    summary: renderSummary,
    experience: renderExperience,
    education: renderEducation,
    skills: renderSkills,
    projects: renderProjects,
    certifications: renderCertifications,
    languages: renderLanguages,
    custom: renderCustom,
  };

  return (
    <Document>
      <Page size="A4" style={s.page}>
        {cv.sectionOrder.map((section) => (
          <React.Fragment key={section}>
            {sectionRenderers[section]?.()}
          </React.Fragment>
        ))}
      </Page>
    </Document>
  );
}

export async function generatePDF(cv: CVDocument): Promise<Blob> {
  const blob = await pdf(<CVPdfDocument cv={cv} />).toBlob();
  return blob;
}
