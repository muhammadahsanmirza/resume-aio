"use client";

import React, { useState } from "react";
import { Toolbar } from "./Toolbar";
import { FormPanel } from "./FormPanel";
import { PreviewPanel } from "./PreviewPanel";
import { SectionManager } from "./SectionManager";
import { SpacingControls } from "./SpacingControls";
import { StylePanel } from "./StylePanel";
import { ImportResumeModal } from "./ImportResumeModal";
import { PanelLeft, Eye } from "lucide-react";

export function BuilderLayout() {
  const [mobileTab, setMobileTab] = useState<"form" | "preview">("form");
  const [showStylePanel, setShowStylePanel] = useState(false);
  const [showImport, setShowImport] = useState(false);

  return (
    <div className="h-screen flex flex-col">
      <Toolbar
        onToggleStyle={() => setShowStylePanel((p) => !p)}
        styleOpen={showStylePanel}
        onOpenImport={() => setShowImport(true)}
      />
      {showStylePanel && <StylePanel onClose={() => setShowStylePanel(false)} />}
      {showImport && <ImportResumeModal onClose={() => setShowImport(false)} />}
      {/* Desktop: side by side */}
      <div className="flex-1 hidden lg:flex overflow-hidden">
        <div className="w-[420px] xl:w-[480px] border-r border-gray-200 overflow-y-auto bg-gray-50 flex-shrink-0">
          <div className="p-4">
            <SectionManager />
            <SpacingControls />
          </div>
          <FormPanel />
        </div>
        <div className="flex-1 overflow-hidden">
          <PreviewPanel />
        </div>
      </div>
      {/* Mobile: tabs */}
      <div className="flex-1 lg:hidden flex flex-col overflow-hidden">
        <div className="flex border-b border-gray-200 bg-white">
          <button
            onClick={() => setMobileTab("form")}
            className={`flex-1 py-2.5 text-sm font-medium flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
              mobileTab === "form"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500"
            }`}
          >
            <PanelLeft size={16} />
            Edit
          </button>
          <button
            onClick={() => setMobileTab("preview")}
            className={`flex-1 py-2.5 text-sm font-medium flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
              mobileTab === "preview"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500"
            }`}
          >
            <Eye size={16} />
            Preview
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {mobileTab === "form" ? (
            <div className="bg-gray-50">
              <div className="p-4">
                <SectionManager />
                <SpacingControls />
              </div>
              <FormPanel />
            </div>
          ) : (
            <PreviewPanel />
          )}
        </div>
      </div>
    </div>
  );
}
