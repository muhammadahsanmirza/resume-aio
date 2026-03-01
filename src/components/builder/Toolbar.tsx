"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useCVContext } from "@/lib/context";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { UserMenu } from "@/components/layout/UserMenu";
import { SaveVersionModal } from "./SaveVersionModal";
import { VersionHistoryModal } from "./VersionHistoryModal";
import { ShareModal } from "./ShareModal";
import { downloadFile } from "@/lib/utils";
import { generatePDF } from "@/lib/pdf-generator";
import { TemplateType } from "@/lib/types";
import {
  ArrowLeft,
  Download,
  FileDown,
  Layout,
  Loader2,
  SlidersHorizontal,
  GitBranch,
  History,
  Share2,
  Palette,
  Upload,
} from "lucide-react";

interface ToolbarProps {
  onToggleStyle?: () => void;
  styleOpen?: boolean;
  onOpenImport?: () => void;
}

export function Toolbar({ onToggleStyle, styleOpen, onOpenImport }: ToolbarProps) {
  const router = useRouter();
  const { currentCV, updateCurrentCV, versions } = useCVContext();
  const [generating, setGenerating] = useState(false);
  const [showSaveVersion, setShowSaveVersion] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showShare, setShowShare] = useState(false);

  if (!currentCV) return null;

  const handleExportJSON = () => {
    const json = JSON.stringify(currentCV, null, 2);
    const name = currentCV.personalInfo.fullName || currentCV.name;
    downloadFile(json, `${name.replace(/\s+/g, "_")}_CV.json`, "application/json");
  };

  const handleDownloadPDF = async () => {
    setGenerating(true);
    try {
      const blob = await generatePDF(currentCV);
      const name = currentCV.personalInfo.fullName || currentCV.name;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${name.replace(/\s+/g, "_")}_CV.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <>
      <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between gap-2 flex-wrap">
        {/* Left: back + title */}
        <div className="flex items-center gap-2 min-w-0">
          <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>
            <ArrowLeft size={16} className="mr-1" />
            Back
          </Button>
          <div className="h-5 w-px bg-gray-200" />
          <h2 className="text-sm font-semibold text-gray-700 truncate max-w-[180px]">
            {currentCV.name}
          </h2>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Template selector */}
          <Select
            options={[
              { value: "classic", label: "Classic" },
              { value: "minimal", label: "Minimal" },
              { value: "modern", label: "Modern" },
              { value: "professional", label: "Professional" },
              { value: "compact", label: "Compact" },
              { value: "executive", label: "Executive" },
            ]}
            value={currentCV.template}
            onChange={(e) =>
              updateCurrentCV({ template: e.target.value as TemplateType })
            }
            className="!py-1.5 !text-xs w-28"
          />

          {/* Spacing toggle */}
          <button
            onClick={() =>
              updateCurrentCV({
                spacingMode: currentCV.spacingMode === "auto" ? "manual" : "auto",
              })
            }
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              currentCV.spacingMode === "manual"
                ? "border-blue-300 bg-blue-50 text-blue-700"
                : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {currentCV.spacingMode === "auto" ? (
              <Layout size={13} />
            ) : (
              <SlidersHorizontal size={13} />
            )}
            {currentCV.spacingMode === "auto" ? "Auto" : "Manual"}
          </button>

          {/* Style panel toggle */}
          <button
            onClick={onToggleStyle}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              styleOpen
                ? "border-purple-300 bg-purple-50 text-purple-700"
                : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
            }`}
            title="Style &amp; Theme"
          >
            <Palette size={13} />
            Style
          </button>

          {/* Import resume */}
          <button
            onClick={onOpenImport}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 transition-colors"
            title="Import resume (PDF or DOCX)"
          >
            <Upload size={13} />
            Import
          </button>

          <div className="h-5 w-px bg-gray-200" />

          {/* Version controls */}
          <button
            onClick={() => setShowSaveVersion(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <GitBranch size={13} />
            Save Version
          </button>

          <button
            onClick={() => setShowHistory(true)}
            className="relative inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <History size={13} />
            History
            {versions.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-blue-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {versions.length > 9 ? "9+" : versions.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setShowShare(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-purple-300 bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors"
          >
            <Share2 size={13} />
            Share
          </button>

          <div className="h-5 w-px bg-gray-200" />

          {/* Export */}
          <Button variant="ghost" size="sm" onClick={handleExportJSON}>
            <FileDown size={13} className="mr-1" />
            JSON
          </Button>

          <Button size="sm" onClick={handleDownloadPDF} disabled={generating}>
            {generating ? (
              <Loader2 size={13} className="mr-1 animate-spin" />
            ) : (
              <Download size={13} className="mr-1" />
            )}
            {generating ? "Generating..." : "PDF"}
          </Button>

          <div className="h-5 w-px bg-gray-200" />
          <UserMenu />
        </div>
      </div>

      <SaveVersionModal
        open={showSaveVersion}
        onClose={() => setShowSaveVersion(false)}
      />
      <VersionHistoryModal
        open={showHistory}
        onClose={() => setShowHistory(false)}
      />
      <ShareModal open={showShare} onClose={() => setShowShare(false)} />
    </>
  );
}
