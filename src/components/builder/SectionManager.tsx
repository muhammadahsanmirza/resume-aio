"use client";

import React from "react";
import { useCVContext } from "@/lib/context";
import { SectionType, CVLayout } from "@/lib/types";
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  useSensor,
  useSensors,
  PointerSensor,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  EyeOff,
  Plus,
  User,
  Link as LinkIcon,
  FileText,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderOpen,
  Award,
  Globe,
  LayoutList,
  GripVertical,
  Columns2,
} from "lucide-react";

const SECTION_META: Record<
  SectionType,
  { label: string; icon: React.ReactNode; removable: boolean }
> = {
  personalInfo: { label: "Personal Info", icon: <User size={13} />, removable: false },
  links: { label: "Links", icon: <LinkIcon size={13} />, removable: true },
  summary: { label: "Summary", icon: <FileText size={13} />, removable: true },
  experience: { label: "Experience", icon: <Briefcase size={13} />, removable: true },
  education: { label: "Education", icon: <GraduationCap size={13} />, removable: true },
  skills: { label: "Skills", icon: <Wrench size={13} />, removable: true },
  projects: { label: "Projects", icon: <FolderOpen size={13} />, removable: true },
  certifications: { label: "Certifications", icon: <Award size={13} />, removable: true },
  languages: { label: "Languages", icon: <Globe size={13} />, removable: true },
  custom: { label: "Custom", icon: <LayoutList size={13} />, removable: true },
};

const ALL_SECTIONS: SectionType[] = [
  "personalInfo", "links", "summary", "experience", "education",
  "skills", "projects", "certifications", "languages", "custom",
];

const LAYOUT_OPTIONS: { value: CVLayout; label: string; desc: string }[] = [
  { value: "single", label: "Single Column", desc: "All sections in one column" },
  { value: "sidebar-left", label: "Sidebar Left", desc: "Narrow sidebar on the left" },
  { value: "sidebar-right", label: "Sidebar Right", desc: "Narrow sidebar on the right" },
];

const DEFAULT_SIDEBAR_SECTIONS: SectionType[] = ["skills", "languages", "certifications", "links"];

// ── Sortable row ─────────────────────────────────────────────────────────────

interface SortableSectionRowProps {
  section: SectionType;
  isSidebarLayout: boolean;
  inSidebar: boolean;
  onRemove: () => void;
  onToggleSidebar: () => void;
}

function SortableSectionRow({
  section,
  isSidebarLayout,
  inSidebar,
  onRemove,
  onToggleSidebar,
}: SortableSectionRowProps) {
  const meta = SECTION_META[section];
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-1.5 py-1.5 px-2 rounded-lg hover:bg-gray-50 group bg-white"
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="p-0.5 cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 transition-colors"
        title="Drag to reorder"
      >
        <GripVertical size={14} />
      </button>

      <span className="text-gray-400">{meta.icon}</span>
      <span className="text-xs text-gray-700 flex-1">{meta.label}</span>

      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        {/* Sidebar toggle (only in sidebar mode, only for removable sections) */}
        {isSidebarLayout && meta.removable && (
          <button
            onClick={onToggleSidebar}
            title={inSidebar ? "Move to main column" : "Move to sidebar"}
            className={`p-0.5 rounded text-[10px] font-medium transition-colors ${
              inSidebar
                ? "bg-blue-100 text-blue-600 hover:bg-blue-200"
                : "hover:bg-gray-200 text-gray-400"
            }`}
          >
            <Columns2 size={12} />
          </button>
        )}
        {meta.removable && (
          <button
            onClick={onRemove}
            className="p-0.5 hover:bg-red-100 rounded text-red-400"
            title="Hide section"
          >
            <EyeOff size={13} />
          </button>
        )}
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export function SectionManager() {
  const { currentCV, updateCurrentCV } = useCVContext();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  if (!currentCV) return null;

  const { sectionOrder } = currentCV;
  const layout: CVLayout = currentCV.layout ?? "single";
  const sidebarSections: SectionType[] = currentCV.sidebarSections ?? [];
  const isSidebarLayout = layout !== "single";

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = sectionOrder.indexOf(active.id as SectionType);
    const newIndex = sectionOrder.indexOf(over.id as SectionType);
    if (oldIndex === -1 || newIndex === -1) return;
    updateCurrentCV({ sectionOrder: arrayMove(sectionOrder, oldIndex, newIndex) });
  };

  const removeSection = (section: SectionType) => {
    updateCurrentCV({ sectionOrder: sectionOrder.filter((s) => s !== section) });
  };

  const addSection = (section: SectionType) => {
    if (!sectionOrder.includes(section)) {
      updateCurrentCV({ sectionOrder: [...sectionOrder, section] });
    }
  };

  const handleLayoutChange = (newLayout: CVLayout) => {
    const updates: Partial<typeof currentCV> = { layout: newLayout };
    // Auto-populate sidebar sections when switching to sidebar mode
    if (newLayout !== "single" && sidebarSections.length === 0) {
      const autoSidebar = DEFAULT_SIDEBAR_SECTIONS.filter((s) => sectionOrder.includes(s));
      updates.sidebarSections = autoSidebar;
    }
    if (newLayout === "single") {
      updates.sidebarSections = [];
    }
    updateCurrentCV(updates);
  };

  const toggleSidebar = (section: SectionType) => {
    const inSidebar = sidebarSections.includes(section);
    if (inSidebar) {
      updateCurrentCV({ sidebarSections: sidebarSections.filter((s) => s !== section) });
    } else {
      updateCurrentCV({ sidebarSections: [...sidebarSections, section] });
    }
  };

  const missing = ALL_SECTIONS.filter((s) => !sectionOrder.includes(s));

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 space-y-4">
      {/* Layout picker */}
      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Layout
        </h3>
        <div className="grid grid-cols-3 gap-1">
          {LAYOUT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleLayoutChange(opt.value)}
              title={opt.desc}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border transition-colors ${
                layout === opt.value
                  ? "border-blue-400 bg-blue-50 text-blue-700"
                  : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              {opt.value === "single" && "Single"}
              {opt.value === "sidebar-left" && "◧ Left"}
              {opt.value === "sidebar-right" && "◨ Right"}
            </button>
          ))}
        </div>
        {isSidebarLayout && (
          <p className="text-[11px] text-gray-400 mt-1.5">
            Hover a section and click{" "}
            <span className="inline-flex items-center gap-0.5 text-blue-500">
              <Columns2 size={11} />
            </span>{" "}
            to move it to the sidebar.
          </p>
        )}
      </div>

      {/* Sections list */}
      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Sections
        </h3>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sectionOrder}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-0.5">
              {sectionOrder.map((section) => (
                <SortableSectionRow
                  key={section}
                  section={section}
                  isSidebarLayout={isSidebarLayout}
                  inSidebar={sidebarSections.includes(section)}
                  onRemove={() => removeSection(section)}
                  onToggleSidebar={() => toggleSidebar(section)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      {/* Add missing sections */}
      {missing.length > 0 && (
        <div className="pt-2 border-t border-gray-100">
          <p className="text-[11px] text-gray-400 mb-1.5">Add sections:</p>
          <div className="flex flex-wrap gap-1">
            {missing.map((section) => (
              <button
                key={section}
                onClick={() => addSection(section)}
                className="inline-flex items-center gap-0.5 px-2 py-1 text-[11px] text-gray-500 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Plus size={11} />
                {SECTION_META[section].label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
