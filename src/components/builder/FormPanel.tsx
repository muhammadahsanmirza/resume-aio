"use client";

import React from "react";
import { useCVContext } from "@/lib/context";
import { SectionType } from "@/lib/types";
import { Accordion } from "@/components/ui/Accordion";
import { PersonalInfoSection } from "@/components/form-sections/PersonalInfoSection";
import { LinksSection } from "@/components/form-sections/LinksSection";
import { SummarySection } from "@/components/form-sections/SummarySection";
import { ExperienceSection } from "@/components/form-sections/ExperienceSection";
import { EducationSection } from "@/components/form-sections/EducationSection";
import { SkillsSection } from "@/components/form-sections/SkillsSection";
import { ProjectsSection } from "@/components/form-sections/ProjectsSection";
import { CertificationsSection } from "@/components/form-sections/CertificationsSection";
import { LanguagesSection } from "@/components/form-sections/LanguagesSection";
import { CustomSectionsForm } from "@/components/form-sections/CustomSection";
import { Input } from "@/components/ui/Input";
import {
  User,
  Link2,
  AlignLeft,
  Briefcase,
  GraduationCap,
  Code2,
  FolderOpen,
  Award,
  Languages,
  LayoutGrid,
} from "lucide-react";

const SECTION_ICONS: Record<SectionType, React.ReactNode> = {
  personalInfo: <User size={14} />,
  links: <Link2 size={14} />,
  summary: <AlignLeft size={14} />,
  experience: <Briefcase size={14} />,
  education: <GraduationCap size={14} />,
  skills: <Code2 size={14} />,
  projects: <FolderOpen size={14} />,
  certifications: <Award size={14} />,
  languages: <Languages size={14} />,
  custom: <LayoutGrid size={14} />,
};

const SECTION_TITLES: Record<SectionType, string> = {
  personalInfo: "Personal Info",
  links: "Links",
  summary: "Summary",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
  languages: "Languages",
  custom: "Custom Sections",
};

export function FormPanel() {
  const { currentCV, updateCurrentCV } = useCVContext();
  if (!currentCV) return null;

  const getSectionBadge = (section: SectionType): number | undefined => {
    switch (section) {
      case "links": return currentCV.links.length || undefined;
      case "experience": return currentCV.experience.length || undefined;
      case "education": return currentCV.education.length || undefined;
      case "skills": return currentCV.skillGroups.length || undefined;
      case "projects": return currentCV.projects.length || undefined;
      case "certifications": return currentCV.certifications.length || undefined;
      case "languages": return currentCV.languages.length || undefined;
      case "custom": return currentCV.customSections.length || undefined;
      default: return undefined;
    }
  };

  const renderSection = (section: SectionType) => {
    switch (section) {
      case "personalInfo":
        return (
          <PersonalInfoSection
            data={currentCV.personalInfo}
            onChange={(personalInfo) => updateCurrentCV({ personalInfo })}
          />
        );
      case "links":
        return (
          <LinksSection
            data={currentCV.links}
            onChange={(links) => updateCurrentCV({ links })}
          />
        );
      case "summary":
        return (
          <SummarySection
            data={currentCV.summary}
            onChange={(summary) => updateCurrentCV({ summary })}
          />
        );
      case "experience":
        return (
          <ExperienceSection
            data={currentCV.experience}
            onChange={(experience) => updateCurrentCV({ experience })}
          />
        );
      case "education":
        return (
          <EducationSection
            data={currentCV.education}
            onChange={(education) => updateCurrentCV({ education })}
          />
        );
      case "skills":
        return (
          <SkillsSection
            data={currentCV.skillGroups}
            onChange={(skillGroups) => updateCurrentCV({ skillGroups })}
          />
        );
      case "projects":
        return (
          <ProjectsSection
            data={currentCV.projects}
            onChange={(projects) => updateCurrentCV({ projects })}
          />
        );
      case "certifications":
        return (
          <CertificationsSection
            data={currentCV.certifications}
            onChange={(certifications) => updateCurrentCV({ certifications })}
          />
        );
      case "languages":
        return (
          <LanguagesSection
            data={currentCV.languages}
            onChange={(languages) => updateCurrentCV({ languages })}
          />
        );
      case "custom":
        return (
          <CustomSectionsForm
            data={currentCV.customSections}
            onChange={(customSections) => updateCurrentCV({ customSections })}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-3 p-4">
      {/* CV name field */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <Input
          label="CV Name"
          value={currentCV.name}
          onChange={(e) => updateCurrentCV({ name: e.target.value })}
        />
      </div>

      {/* Sections as accordions */}
      {currentCV.sectionOrder.map((section) => (
        <Accordion
          key={section}
          title={SECTION_TITLES[section]}
          icon={SECTION_ICONS[section]}
          badge={getSectionBadge(section)}
          defaultOpen={section === "personalInfo"}
        >
          {renderSection(section)}
        </Accordion>
      ))}
    </div>
  );
}
