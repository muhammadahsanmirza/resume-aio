"use client";

import React, { useState, useEffect } from "react";
import { useCVContext } from "@/lib/context";
import { SectionType, CVTheme, CVFontFamily, TextAlign, HeadingStyle, SkillDisplayMode } from "@/lib/types";
import { DEFAULT_THEME, THEME_PRESETS } from "@/lib/defaults";
import { ALL_FONTS, buildGoogleFontsUrl, cssFontFamily } from "@/lib/fonts";
import {
  X,
  RotateCcw,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  CaseSensitive,
  CaseUpper,
  Type,
  Palette,
  Columns2,
  LayoutGrid,
  Hash,
  BarChart3,
} from "lucide-react";

const SECTION_LABELS: { section: SectionType; label: string }[] = [
  { section: "summary", label: "Summary" },
  { section: "experience", label: "Experience" },
  { section: "education", label: "Education" },
  { section: "skills", label: "Skills" },
  { section: "projects", label: "Projects" },
  { section: "certifications", label: "Certifications" },
  { section: "languages", label: "Languages" },
  { section: "custom", label: "Custom" },
];

// ── Reusable controls ─────────────────────────────────────────────────────────

function ColorInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <label className="text-xs text-gray-600 flex-1">{label}</label>
      <div className="flex items-center gap-1.5">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-7 h-7 rounded cursor-pointer border border-gray-200 p-0.5"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => {
            const v = e.target.value;
            if (/^#[0-9a-fA-F]{0,6}$/.test(v)) onChange(v);
          }}
          className="w-[72px] text-[11px] border border-gray-200 rounded px-1.5 py-1 font-mono"
          maxLength={7}
        />
      </div>
    </div>
  );
}

function SliderInput({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format?: (v: number) => string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label className="text-xs text-gray-600">{label}</label>
        <span className="text-[11px] font-mono text-gray-500">
          {format ? format(value) : value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 accent-blue-500 cursor-pointer"
      />
    </div>
  );
}

function AlignmentButtons({
  value,
  onChange,
}: {
  value: TextAlign;
  onChange: (v: TextAlign) => void;
}) {
  const options: { value: TextAlign; icon: React.ReactNode; label: string }[] = [
    { value: "left", icon: <AlignLeft size={14} />, label: "Left" },
    { value: "center", icon: <AlignCenter size={14} />, label: "Center" },
    { value: "right", icon: <AlignRight size={14} />, label: "Right" },
    { value: "justify", icon: <AlignJustify size={14} />, label: "Justify" },
  ];
  return (
    <div className="flex gap-0.5 bg-gray-100 rounded-lg p-0.5">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          title={opt.label}
          className={`flex-1 flex items-center justify-center p-1.5 rounded-md transition-colors ${
            value === opt.value
              ? "bg-white shadow-sm text-blue-600"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          {opt.icon}
        </button>
      ))}
    </div>
  );
}

function HeadingStyleButtons({
  value,
  onChange,
}: {
  value: HeadingStyle;
  onChange: (v: HeadingStyle) => void;
}) {
  const options: { value: HeadingStyle; icon: React.ReactNode; label: string }[] = [
    { value: "uppercase", icon: <CaseUpper size={14} />, label: "UPPERCASE" },
    { value: "titlecase", icon: <CaseSensitive size={14} />, label: "Title Case" },
    { value: "normal", icon: <Type size={14} />, label: "Normal" },
  ];
  return (
    <div className="flex gap-0.5 bg-gray-100 rounded-lg p-0.5">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          title={opt.label}
          className={`flex-1 flex items-center justify-center gap-1 p-1.5 rounded-md text-[11px] font-medium transition-colors ${
            value === opt.value
              ? "bg-white shadow-sm text-blue-600"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          {opt.icon}
        </button>
      ))}
    </div>
  );
}

function SkillModeButtons({
  value,
  onChange,
}: {
  value: SkillDisplayMode;
  onChange: (v: SkillDisplayMode) => void;
}) {
  const options: { value: SkillDisplayMode; icon: React.ReactNode; label: string }[] = [
    { value: "inline", icon: <AlignLeft size={13} />, label: "Inline" },
    { value: "columns", icon: <Columns2 size={13} />, label: "Columns" },
    { value: "tags", icon: <Hash size={13} />, label: "Tags" },
    { value: "bars", icon: <BarChart3 size={13} />, label: "Bars" },
  ];
  return (
    <div className="flex gap-0.5 bg-gray-100 rounded-lg p-0.5">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          title={opt.label}
          className={`flex-1 flex items-center justify-center gap-0.5 p-1.5 rounded-md text-[10px] font-medium transition-colors ${
            value === opt.value
              ? "bg-white shadow-sm text-blue-600"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          {opt.icon}
          <span className="hidden xl:inline">{opt.label}</span>
        </button>
      ))}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

interface StylePanelProps {
  onClose: () => void;
}

export function StylePanel({ onClose }: StylePanelProps) {
  const { currentCV, updateCurrentCV } = useCVContext();
  const [activeTab, setActiveTab] = useState<"global" | "section" | "presets">("global");
  const [selectedSection, setSelectedSection] = useState<SectionType>("experience");

  // Load Google Fonts CSS for the current font
  useEffect(() => {
    if (!currentCV) return;
    const fontName = currentCV.theme?.fontFamily ?? DEFAULT_THEME.fontFamily;
    const url = buildGoogleFontsUrl([fontName]);
    if (!url) return;

    const id = `gfont-${fontName.replace(/\s+/g, "-")}`;
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = url;
    document.head.appendChild(link);
  }, [currentCV?.theme?.fontFamily]);

  if (!currentCV) return null;

  const globalTheme: CVTheme = { ...DEFAULT_THEME, ...(currentCV.theme ?? {}) };

  const updateGlobal = (updates: Partial<CVTheme>) => {
    updateCurrentCV({ theme: { ...globalTheme, ...updates } });
  };

  const sectionOverrides = currentCV.sectionThemeOverrides?.[selectedSection] ?? {};
  const hasOverrides = Object.keys(sectionOverrides).length > 0;

  const updateSectionOverride = (updates: Partial<CVTheme>) => {
    updateCurrentCV({
      sectionThemeOverrides: {
        ...currentCV.sectionThemeOverrides,
        [selectedSection]: { ...sectionOverrides, ...updates },
      },
    });
  };

  const resetSectionOverride = () => {
    const overrides = { ...(currentCV.sectionThemeOverrides ?? {}) };
    delete overrides[selectedSection];
    updateCurrentCV({ sectionThemeOverrides: overrides });
  };

  const applyPreset = (preset: typeof THEME_PRESETS[0]) => {
    // Load the preset font
    const url = buildGoogleFontsUrl([preset.theme.fontFamily]);
    if (url) {
      const id = `gfont-${preset.theme.fontFamily.replace(/\s+/g, "-")}`;
      if (!document.getElementById(id)) {
        const link = document.createElement("link");
        link.id = id;
        link.rel = "stylesheet";
        link.href = url;
        document.head.appendChild(link);
      }
    }
    updateCurrentCV({ theme: { ...preset.theme } });
  };

  // Group fonts by category
  const fontsByCategory = ALL_FONTS.reduce<Record<string, typeof ALL_FONTS>>((acc, f) => {
    (acc[f.category] = acc[f.category] || []).push(f);
    return acc;
  }, {});

  return (
    <div className="fixed right-0 top-0 bottom-0 w-80 bg-white border-l border-gray-200 shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50 flex-shrink-0">
        <h3 className="text-sm font-semibold text-gray-800">Style &amp; Theme</h3>
        <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded transition-colors">
          <X size={16} className="text-gray-500" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 flex-shrink-0">
        {(["global", "section", "presets"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2.5 text-xs font-medium transition-colors ${
              activeTab === tab
                ? "border-b-2 border-blue-500 text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab === "global" ? "Global" : tab === "section" ? "Per Section" : "Presets"}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {activeTab === "presets" && (
          <div className="space-y-2">
            <p className="text-xs text-gray-500">Choose a preset to quickly style your CV:</p>
            <div className="grid grid-cols-2 gap-2">
              {THEME_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => applyPreset(preset)}
                  className={`p-2.5 rounded-lg border text-left transition-all hover:shadow-sm ${
                    globalTheme.fontFamily === preset.theme.fontFamily &&
                    globalTheme.headingColor === preset.theme.headingColor
                      ? "border-blue-400 bg-blue-50 ring-1 ring-blue-200"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: preset.theme.headingColor }} />
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: preset.theme.accentColor }} />
                  </div>
                  <div className="text-[11px] font-medium text-gray-700">{preset.name}</div>
                  <div className="text-[10px] text-gray-400" style={{ fontFamily: cssFontFamily(preset.theme.fontFamily) }}>
                    {preset.theme.fontFamily}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === "global" && (
          <>
            {/* Font Family */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block">
                Font Family
              </label>
              <select
                value={globalTheme.fontFamily}
                onChange={(e) => {
                  const fontName = e.target.value;
                  // Load Google Font CSS
                  const url = buildGoogleFontsUrl([fontName]);
                  if (url) {
                    const id = `gfont-${fontName.replace(/\s+/g, "-")}`;
                    if (!document.getElementById(id)) {
                      const link = document.createElement("link");
                      link.id = id;
                      link.rel = "stylesheet";
                      link.href = url;
                      document.head.appendChild(link);
                    }
                  }
                  updateGlobal({ fontFamily: fontName as CVFontFamily });
                }}
                className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                style={{ fontFamily: cssFontFamily(globalTheme.fontFamily) }}
              >
                {Object.entries(fontsByCategory).map(([category, fonts]) => (
                  <optgroup key={category} label={category.charAt(0).toUpperCase() + category.slice(1)}>
                    {fonts.map((f) => (
                      <option key={f.name} value={f.name} style={{ fontFamily: cssFontFamily(f.name) }}>
                        {f.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              {/* Font preview */}
              <div className="px-3 py-2 bg-gray-50 rounded-lg" style={{ fontFamily: cssFontFamily(globalTheme.fontFamily) }}>
                <div className="text-sm font-bold" style={{ color: globalTheme.headingColor }}>
                  {globalTheme.fontFamily}
                </div>
                <div className="text-xs" style={{ color: globalTheme.bodyColor }}>
                  The quick brown fox jumps over the lazy dog
                </div>
              </div>
            </div>

            {/* Text Alignment */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Text Alignment
              </h4>
              <div className="space-y-1.5">
                <label className="text-[11px] text-gray-600">Header</label>
                <AlignmentButtons
                  value={globalTheme.headerTextAlign ?? "center"}
                  onChange={(v) => updateGlobal({ headerTextAlign: v })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] text-gray-600">Body</label>
                <AlignmentButtons
                  value={globalTheme.bodyTextAlign ?? "left"}
                  onChange={(v) => updateGlobal({ bodyTextAlign: v })}
                />
              </div>
            </div>

            {/* Heading Style */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Heading Style
              </h4>
              <HeadingStyleButtons
                value={globalTheme.headingStyle ?? "uppercase"}
                onChange={(v) => updateGlobal({ headingStyle: v })}
              />
            </div>

            {/* Skill Display */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Skills Display
              </h4>
              <SkillModeButtons
                value={globalTheme.skillDisplayMode ?? "inline"}
                onChange={(v) => updateGlobal({ skillDisplayMode: v })}
              />
            </div>

            {/* Colors */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Colors
              </h4>
              <ColorInput
                label="Heading Color"
                value={globalTheme.headingColor}
                onChange={(v) => updateGlobal({ headingColor: v })}
              />
              <ColorInput
                label="Accent Color"
                value={globalTheme.accentColor}
                onChange={(v) => updateGlobal({ accentColor: v })}
              />
              <ColorInput
                label="Body Color"
                value={globalTheme.bodyColor}
                onChange={(v) => updateGlobal({ bodyColor: v })}
              />
              <ColorInput
                label="Sidebar BG"
                value={globalTheme.sidebarColor ?? "#f3f4f6"}
                onChange={(v) => updateGlobal({ sidebarColor: v })}
              />
            </div>

            {/* Typography */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Typography
              </h4>
              <SliderInput
                label="Base Font Size"
                value={globalTheme.baseFontSize}
                min={9}
                max={13}
                step={0.5}
                format={(v) => `${v}px`}
                onChange={(v) => updateGlobal({ baseFontSize: v })}
              />
              <SliderInput
                label="Line Height"
                value={globalTheme.lineHeight}
                min={1.2}
                max={2.0}
                step={0.05}
                format={(v) => v.toFixed(2)}
                onChange={(v) => updateGlobal({ lineHeight: v })}
              />
              <SliderInput
                label="Sidebar Width"
                value={globalTheme.sidebarWidth ?? 220}
                min={160}
                max={300}
                step={10}
                format={(v) => `${v}px`}
                onChange={(v) => updateGlobal({ sidebarWidth: v })}
              />
            </div>

            {/* Reset */}
            <button
              onClick={() => updateCurrentCV({ theme: { ...DEFAULT_THEME } })}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 transition-colors"
            >
              <RotateCcw size={12} />
              Reset to Defaults
            </button>
          </>
        )}

        {activeTab === "section" && (
          <>
            {/* Section selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block">
                Section
              </label>
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value as SectionType)}
                className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {SECTION_LABELS.map(({ section, label }) => (
                  <option key={section} value={section}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {hasOverrides ? (
              <div className="flex items-center justify-between">
                <span className="text-xs text-green-600 font-medium">
                  Has custom overrides
                </span>
                <button
                  onClick={resetSectionOverride}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-500 transition-colors"
                >
                  <RotateCcw size={11} />
                  Reset section
                </button>
              </div>
            ) : (
              <p className="text-xs text-gray-400">
                Set overrides for this section only. Leave unchanged to use global theme.
              </p>
            )}

            {/* Override colors */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Color Overrides
              </h4>
              <ColorInput
                label="Heading Color"
                value={sectionOverrides.headingColor ?? globalTheme.headingColor}
                onChange={(v) => updateSectionOverride({ headingColor: v })}
              />
              <ColorInput
                label="Accent Color"
                value={sectionOverrides.accentColor ?? globalTheme.accentColor}
                onChange={(v) => updateSectionOverride({ accentColor: v })}
              />
              <ColorInput
                label="Body Color"
                value={sectionOverrides.bodyColor ?? globalTheme.bodyColor}
                onChange={(v) => updateSectionOverride({ bodyColor: v })}
              />
            </div>

            {/* Font override */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Font Override
              </h4>
              <select
                value={sectionOverrides.fontFamily ?? globalTheme.fontFamily}
                onChange={(e) => {
                  const fontName = e.target.value;
                  const url = buildGoogleFontsUrl([fontName]);
                  if (url) {
                    const id = `gfont-${fontName.replace(/\s+/g, "-")}`;
                    if (!document.getElementById(id)) {
                      const link = document.createElement("link");
                      link.id = id;
                      link.rel = "stylesheet";
                      link.href = url;
                      document.head.appendChild(link);
                    }
                  }
                  updateSectionOverride({ fontFamily: fontName as CVFontFamily });
                }}
                className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {ALL_FONTS.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
