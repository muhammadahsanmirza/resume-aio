"use client";

import React, { useRef, useState, useCallback } from "react";
import { useCVContext } from "@/lib/context";
import { v4 as uuidv4 } from "uuid";
import {
  Upload,
  X,
  FileText,
  CheckCircle,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { ParsedResumeData } from "@/app/api/import-resume/route";

interface Props {
  onClose: () => void;
}

type ImportSection =
  | "personalInfo"
  | "links"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages";

const SECTION_LABELS: Record<ImportSection, string> = {
  personalInfo: "Personal Info",
  links: "Links",
  summary: "Summary",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
  languages: "Languages",
};

function confidenceBadge(score: number) {
  if (score >= 0.7)
    return (
      <span className="inline-flex items-center gap-1 text-[10px] text-green-600 font-medium">
        <CheckCircle size={11} /> High
      </span>
    );
  if (score >= 0.4)
    return (
      <span className="inline-flex items-center gap-1 text-[10px] text-yellow-600 font-medium">
        <AlertCircle size={11} /> Medium
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-[10px] text-gray-400 font-medium">
      <AlertCircle size={11} /> Low
    </span>
  );
}

function SectionPreview({
  section,
  data,
  confidence,
}: {
  section: ImportSection;
  data: ParsedResumeData;
  confidence: number;
}) {
  const [open, setOpen] = useState(false);

  const renderContent = () => {
    switch (section) {
      case "personalInfo": {
        const p = data.personalInfo;
        if (!p) return null;
        return (
          <div className="text-xs text-gray-600 space-y-0.5">
            {p.fullName && <div><span className="text-gray-400">Name:</span> {p.fullName}</div>}
            {p.title && <div><span className="text-gray-400">Title:</span> {p.title}</div>}
            {p.email && <div><span className="text-gray-400">Email:</span> {p.email}</div>}
            {p.phone && <div><span className="text-gray-400">Phone:</span> {p.phone}</div>}
            {p.location && <div><span className="text-gray-400">Location:</span> {p.location}</div>}
          </div>
        );
      }
      case "links":
        return (
          <div className="text-xs text-gray-600 space-y-0.5">
            {data.links?.map((l, i) => (
              <div key={i}>{l.platform}: {l.url}</div>
            ))}
          </div>
        );
      case "summary":
        return <p className="text-xs text-gray-600 line-clamp-3">{data.summary}</p>;
      case "experience":
        return (
          <div className="text-xs text-gray-600 space-y-1">
            {data.experience?.slice(0, 3).map((e, i) => (
              <div key={i} className="border-l-2 border-gray-200 pl-2">
                <div className="font-medium">{e.position || e.company}</div>
                {e.position && <div className="text-gray-400">{e.company}</div>}
              </div>
            ))}
            {(data.experience?.length ?? 0) > 3 && (
              <div className="text-gray-400">+{data.experience!.length - 3} more</div>
            )}
          </div>
        );
      case "education":
        return (
          <div className="text-xs text-gray-600 space-y-1">
            {data.education?.map((e, i) => (
              <div key={i} className="border-l-2 border-gray-200 pl-2">
                <div className="font-medium">{e.institution}</div>
                {e.degree && <div className="text-gray-400">{e.degree}</div>}
              </div>
            ))}
          </div>
        );
      case "skills":
        return (
          <div className="text-xs text-gray-600 space-y-0.5">
            {data.skills?.map((g, i) => (
              <div key={i}>
                {g.name && <span className="font-medium text-gray-500">{g.name}: </span>}
                {g.skills.slice(0, 6).join(", ")}
                {g.skills.length > 6 && " ..."}
              </div>
            ))}
          </div>
        );
      case "projects":
        return (
          <div className="text-xs text-gray-600 space-y-0.5">
            {data.projects?.map((p, i) => (
              <div key={i} className="font-medium">{p.title}</div>
            ))}
          </div>
        );
      case "certifications":
        return (
          <div className="text-xs text-gray-600 space-y-0.5">
            {data.certifications?.map((c, i) => (
              <div key={i}>{c.name}</div>
            ))}
          </div>
        );
      case "languages":
        return (
          <div className="text-xs text-gray-600 space-y-0.5">
            {data.languages?.map((l, i) => (
              <div key={i}>{l.name} — {l.proficiency}</div>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  const content = renderContent();
  if (!content) return null;

  return (
    <div className="mt-2">
      <button
        onClick={() => setOpen((p) => !p)}
        className="text-[11px] text-gray-400 hover:text-gray-600 flex items-center gap-0.5"
      >
        {open ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
        {open ? "Hide preview" : "Preview"}
      </button>
      {open && <div className="mt-1.5 bg-gray-50 rounded p-2">{content}</div>}
    </div>
  );
}

export function ImportResumeModal({ onClose }: Props) {
  const { currentCV, updateCurrentCV } = useCVContext();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedResumeData | null>(null);
  const [selected, setSelected] = useState<Set<ImportSection>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const AVAILABLE_SECTIONS: ImportSection[] = [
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

  const hasData = (section: ImportSection): boolean => {
    if (!parsed) return false;
    switch (section) {
      case "personalInfo": return !!parsed.personalInfo?.fullName;
      case "links": return (parsed.links?.length ?? 0) > 0;
      case "summary": return (parsed.summary?.trim().length ?? 0) > 0;
      case "experience": return (parsed.experience?.length ?? 0) > 0;
      case "education": return (parsed.education?.length ?? 0) > 0;
      case "skills": return (parsed.skills?.length ?? 0) > 0;
      case "projects": return (parsed.projects?.length ?? 0) > 0;
      case "certifications": return (parsed.certifications?.length ?? 0) > 0;
      case "languages": return (parsed.languages?.length ?? 0) > 0;
    }
  };

  const uploadFile = useCallback(async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be under 5 MB");
      return;
    }
    setUploading(true);
    setError(null);
    setParsed(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/import-resume", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Upload failed");
        return;
      }
      const data: ParsedResumeData = json;
      setParsed(data);
      // Auto-select sections that have data with medium+ confidence
      const autoSelect = new Set<ImportSection>();
      for (const s of AVAILABLE_SECTIONS) {
        const conf = data.confidence[s] ?? 0;
        if (hasDataFor(data, s) && conf >= 0.4) autoSelect.add(s);
      }
      setSelected(autoSelect);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setUploading(false);
    }
  }, []);

  function hasDataFor(data: ParsedResumeData, section: ImportSection): boolean {
    switch (section) {
      case "personalInfo": return !!data.personalInfo?.fullName;
      case "links": return (data.links?.length ?? 0) > 0;
      case "summary": return (data.summary?.trim().length ?? 0) > 0;
      case "experience": return (data.experience?.length ?? 0) > 0;
      case "education": return (data.education?.length ?? 0) > 0;
      case "skills": return (data.skills?.length ?? 0) > 0;
      case "projects": return (data.projects?.length ?? 0) > 0;
      case "certifications": return (data.certifications?.length ?? 0) > 0;
      case "languages": return (data.languages?.length ?? 0) > 0;
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) uploadFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  const toggleSection = (section: ImportSection) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(section)) next.delete(section);
      else next.add(section);
      return next;
    });
  };

  const handleImport = () => {
    if (!parsed || !currentCV) return;

    const updates: Partial<typeof currentCV> = {};

    if (selected.has("personalInfo") && parsed.personalInfo) {
      updates.personalInfo = {
        ...currentCV.personalInfo,
        ...Object.fromEntries(
          Object.entries(parsed.personalInfo).filter(([, v]) => v)
        ),
      };
    }

    if (selected.has("links") && parsed.links) {
      const newLinks = parsed.links.map((l) => ({ ...l, id: uuidv4() }));
      updates.links = [...currentCV.links, ...newLinks];
    }

    if (selected.has("summary") && parsed.summary) {
      updates.summary = parsed.summary;
    }

    if (selected.has("experience") && parsed.experience) {
      updates.experience = parsed.experience.map((e) => ({
        id: uuidv4(),
        company: e.company,
        position: e.position,
        startDate: e.startDate,
        endDate: e.endDate,
        location: e.location,
        current: e.current,
        description: "",
        bullets: e.bullets,
      }));
    }

    if (selected.has("education") && parsed.education) {
      updates.education = parsed.education.map((e) => ({
        id: uuidv4(),
        institution: e.institution,
        degree: e.degree,
        field: e.field,
        startDate: e.startDate,
        endDate: e.endDate,
        gpa: e.gpa,
        details: e.details,
      }));
    }

    if (selected.has("skills") && parsed.skills) {
      updates.skillGroups = parsed.skills.map((s) => ({
        id: uuidv4(),
        name: s.name,
        skills: s.skills,
      }));
    }

    if (selected.has("projects") && parsed.projects) {
      updates.projects = parsed.projects.map((p) => ({
        id: uuidv4(),
        title: p.title,
        description: p.description,
        technologies: p.technologies,
        link: p.link,
        bullets: p.bullets,
      }));
    }

    if (selected.has("certifications") && parsed.certifications) {
      updates.certifications = parsed.certifications.map((c) => ({
        id: uuidv4(),
        name: c.name,
        issuer: c.issuer,
        date: c.date,
        credentialUrl: c.credentialUrl,
      }));
    }

    if (selected.has("languages") && parsed.languages) {
      updates.languages = parsed.languages.map((l) => ({
        id: uuidv4(),
        name: l.name,
        proficiency: l.proficiency,
      }));
    }

    updateCurrentCV(updates);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 flex-shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-gray-800">Import Resume</h2>
            <p className="text-xs text-gray-400 mt-0.5">PDF or DOCX — up to 5 MB</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={16} className="text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Drop zone */}
          {!parsed && (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                dragging
                  ? "border-blue-400 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={handleFileChange}
              />
              {uploading ? (
                <div className="flex flex-col items-center gap-2 text-gray-500">
                  <Loader2 size={32} className="animate-spin text-blue-500" />
                  <p className="text-sm">Parsing your resume...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-gray-400">
                  <Upload size={32} />
                  <p className="text-sm font-medium text-gray-600">
                    Drop your resume here or click to browse
                  </p>
                  <p className="text-xs">PDF or DOCX — best effort extraction</p>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-sm text-red-600">
              <AlertCircle size={15} />
              {error}
            </div>
          )}

          {/* Results */}
          {parsed && (
            <>
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-green-500" />
                <p className="text-sm font-medium text-gray-700">
                  Resume parsed. Select sections to import:
                </p>
              </div>

              <div className="space-y-2">
                {AVAILABLE_SECTIONS.map((section) => {
                  const hasD = hasData(section);
                  const conf = parsed.confidence[section] ?? 0;
                  return (
                    <label
                      key={section}
                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        !hasD
                          ? "border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed"
                          : selected.has(section)
                          ? "border-blue-300 bg-blue-50"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected.has(section)}
                        disabled={!hasD}
                        onChange={() => hasD && toggleSection(section)}
                        className="mt-0.5 accent-blue-500"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-gray-700">
                            {SECTION_LABELS[section]}
                          </span>
                          {hasD && confidenceBadge(conf)}
                          {!hasD && (
                            <span className="text-[10px] text-gray-400">Not found</span>
                          )}
                        </div>
                        {hasD && (
                          <SectionPreview
                            section={section}
                            data={parsed}
                            confidence={conf}
                          />
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>

              {/* Re-upload */}
              <button
                onClick={() => {
                  setParsed(null);
                  setError(null);
                  setSelected(new Set());
                }}
                className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
              >
                <FileText size={12} />
                Upload a different file
              </button>
            </>
          )}
        </div>

        {/* Footer */}
        {parsed && (
          <div className="px-5 py-4 border-t border-gray-200 flex-shrink-0 flex items-center justify-between gap-3">
            <p className="text-xs text-gray-400">
              {selected.size} section{selected.size !== 1 ? "s" : ""} selected
            </p>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleImport}
                disabled={selected.size === 0}
                className="px-4 py-1.5 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                Import Selected
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
