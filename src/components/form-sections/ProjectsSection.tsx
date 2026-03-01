"use client";

import React from "react";
import { Input } from "@/components/ui/Input";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { Button } from "@/components/ui/Button";
import { Project } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { Plus, Trash2, X } from "lucide-react";

interface Props {
  data: Project[];
  onChange: (data: Project[]) => void;
}

export function ProjectsSection({ data, onChange }: Props) {
  const addEntry = () => {
    onChange([
      ...data,
      { id: generateId(), title: "", description: "", technologies: [], link: "", bullets: [""] },
    ]);
  };

  const updateEntry = (id: string, updates: Partial<Project>) => {
    onChange(data.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const removeEntry = (id: string) => {
    onChange(data.filter((item) => item.id !== id));
  };

  const updateBullet = (id: string, bulletIdx: number, value: string) => {
    const item = data.find((e) => e.id === id);
    if (!item) return;
    const newBullets = [...item.bullets];
    newBullets[bulletIdx] = value;
    updateEntry(id, { bullets: newBullets });
  };

  const addBullet = (id: string) => {
    const item = data.find((e) => e.id === id);
    if (!item) return;
    updateEntry(id, { bullets: [...item.bullets, ""] });
  };

  const removeBullet = (id: string, bulletIdx: number) => {
    const item = data.find((e) => e.id === id);
    if (!item) return;
    updateEntry(id, { bullets: item.bullets.filter((_, i) => i !== bulletIdx) });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">Projects</h3>
        <Button variant="ghost" size="sm" onClick={addEntry}>
          <Plus size={14} className="mr-1" />
          Add
        </Button>
      </div>

      {data.length === 0 && (
        <p className="text-xs text-gray-400">Add your notable projects...</p>
      )}

      {data.map((entry, idx) => (
        <div key={entry.id} className="p-3 bg-gray-50 rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Project {idx + 1}</span>
            <button onClick={() => removeEntry(entry.id)} className="p-1 hover:bg-red-50 rounded">
              <Trash2 size={14} className="text-red-500" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Input
              placeholder="Project Title"
              value={entry.title}
              onChange={(e) => updateEntry(entry.id, { title: e.target.value })}
            />
            <Input
              placeholder="Link (optional)"
              value={entry.link}
              onChange={(e) => updateEntry(entry.id, { link: e.target.value })}
            />
          </div>

          <Input
            placeholder="Technologies (comma-separated): React, Node.js, PostgreSQL"
            value={entry.technologies.join(", ")}
            onChange={(e) =>
              updateEntry(entry.id, {
                technologies: e.target.value.split(",").map((s) => s.trimStart()),
              })
            }
          />

          <div className="pt-2">
            <label className="block text-xs font-medium text-gray-700 mb-1.5">Description &amp; Highlights</label>
            <RichTextEditor
              value={entry.description || (entry.bullets && entry.bullets.length > 0 ? "<ul><li>" + entry.bullets.join("</li><li>") + "</li></ul>" : "")}
              onChange={(html) => updateEntry(entry.id, { description: html })}
              placeholder="Describe the project, your role, and key highlights..."
            />
          </div>
        </div>
      ))}
    </div>
  );
}
