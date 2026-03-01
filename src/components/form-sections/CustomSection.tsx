"use client";

import React from "react";
import { Input } from "@/components/ui/Input";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { Button } from "@/components/ui/Button";
import { CustomSection, CustomSectionItem } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

interface Props {
  data: CustomSection[];
  onChange: (data: CustomSection[]) => void;
}

export function CustomSectionsForm({ data, onChange }: Props) {
  const addSection = () => {
    onChange([...data, { id: generateId(), title: "", items: [] }]);
  };

  const updateSection = (id: string, updates: Partial<CustomSection>) => {
    onChange(data.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  const removeSection = (id: string) => {
    onChange(data.filter((s) => s.id !== id));
  };

  const addItem = (sectionId: string) => {
    const section = data.find((s) => s.id === sectionId);
    if (!section) return;
    updateSection(sectionId, {
      items: [...section.items, { id: generateId(), title: "", description: "" }],
    });
  };

  const updateItem = (sectionId: string, itemId: string, updates: Partial<CustomSectionItem>) => {
    const section = data.find((s) => s.id === sectionId);
    if (!section) return;
    updateSection(sectionId, {
      items: section.items.map((item) => (item.id === itemId ? { ...item, ...updates } : item)),
    });
  };

  const removeItem = (sectionId: string, itemId: string) => {
    const section = data.find((s) => s.id === sectionId);
    if (!section) return;
    updateSection(sectionId, { items: section.items.filter((item) => item.id !== itemId) });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">Custom Sections</h3>
        <Button variant="ghost" size="sm" onClick={addSection}>
          <Plus size={14} className="mr-1" />
          Add Section
        </Button>
      </div>

      {data.length === 0 && (
        <p className="text-xs text-gray-400">Add custom sections (e.g., Awards, Volunteer Work)...</p>
      )}

      {data.map((section) => (
        <div key={section.id} className="p-3 bg-gray-50 rounded-lg space-y-3">
          <div className="flex items-center gap-2">
            <Input
              placeholder="Section Title (e.g., Awards)"
              value={section.title}
              onChange={(e) => updateSection(section.id, { title: e.target.value })}
              className="flex-1"
            />
            <button onClick={() => removeSection(section.id)} className="p-1.5 hover:bg-red-50 rounded">
              <Trash2 size={14} className="text-red-500" />
            </button>
          </div>

          {section.items.map((item) => (
            <div key={item.id} className="pl-3 border-l-2 border-gray-200 space-y-1.5">
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Item title"
                  value={item.title}
                  onChange={(e) => updateItem(section.id, item.id, { title: e.target.value })}
                  className="flex-1"
                />
                <button onClick={() => removeItem(section.id, item.id)} className="p-1 hover:bg-red-50 rounded">
                  <Trash2 size={12} className="text-red-400" />
                </button>
              </div>
              <RichTextEditor
                value={item.description}
                onChange={(html) => updateItem(section.id, item.id, { description: html })}
                placeholder="Description..."
              />
            </div>
          ))}

          <button onClick={() => addItem(section.id)} className="text-xs text-blue-600 hover:text-blue-700">
            + Add item
          </button>
        </div>
      ))}
    </div>
  );
}
