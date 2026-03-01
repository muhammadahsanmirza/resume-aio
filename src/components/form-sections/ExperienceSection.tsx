"use client";

import React from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { Experience } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { Plus, Trash2, X } from "lucide-react";

interface Props {
  data: Experience[];
  onChange: (data: Experience[]) => void;
}

export function ExperienceSection({ data, onChange }: Props) {
  const addEntry = () => {
    onChange([
      ...data,
      {
        id: generateId(),
        company: "",
        position: "",
        startDate: "",
        endDate: "",
        location: "",
        current: false,
        description: "",
        bullets: [],
      },
    ]);
  };

  const updateEntry = (id: string, updates: Partial<Experience>) => {
    onChange(data.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const removeEntry = (id: string) => {
    onChange(data.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">Experience</h3>
        <Button variant="ghost" size="sm" onClick={addEntry}>
          <Plus size={14} className="mr-1" />
          Add
        </Button>
      </div>

      {data.length === 0 && (
        <p className="text-xs text-gray-400">Add your work experience...</p>
      )}

      {data.map((entry, idx) => (
        <div key={entry.id} className="p-3 bg-gray-50 border border-gray-100 rounded-xl space-y-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Role {idx + 1}
            </span>
            <button
              onClick={() => removeEntry(entry.id)}
              className="p-1 hover:bg-red-100 rounded-md transition-colors"
              title="Remove role"
            >
              <Trash2 size={14} className="text-red-500" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              placeholder="Company name"
              value={entry.company}
              onChange={(e) => updateEntry(entry.id, { company: e.target.value })}
            />
            <Input
              placeholder="Position / Title"
              value={entry.position}
              onChange={(e) => updateEntry(entry.id, { position: e.target.value })}
            />
            <Input
              placeholder="Start (YYYY-MM)"
              type="month"
              value={entry.startDate}
              onChange={(e) => updateEntry(entry.id, { startDate: e.target.value })}
            />
            <div className="flex items-center gap-2">
              {entry.current ? (
                <span className="flex-1 px-3 py-1.5 text-sm text-gray-600 bg-gray-200/60 rounded-lg text-center font-medium">
                  Present
                </span>
              ) : (
                <Input
                  placeholder="End (YYYY-MM)"
                  type="month"
                  value={entry.endDate}
                  onChange={(e) => updateEntry(entry.id, { endDate: e.target.value })}
                  className="flex-1"
                />
              )}
              <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={entry.current}
                  onChange={(e) =>
                    updateEntry(entry.id, {
                      current: e.target.checked,
                      endDate: e.target.checked ? "" : entry.endDate,
                    })
                  }
                  className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                />
                Current
              </label>
            </div>
            <Input
              placeholder="Location (e.g. Remote, City)"
              value={entry.location}
              onChange={(e) => updateEntry(entry.id, { location: e.target.value })}
              className="sm:col-span-2"
            />
          </div>

          <div className="pt-2">
            <label className="block text-xs font-medium text-gray-700 mb-1.5">Description</label>
            <RichTextEditor
              value={entry.description || (entry.bullets && entry.bullets.length > 0 ? "<ul><li>" + entry.bullets.join("</li><li>") + "</li></ul>" : "")}
              onChange={(html) => updateEntry(entry.id, { description: html })}
              placeholder="Describe your responsibilities and achievements..."
            />
          </div>
        </div>
      ))}
    </div>
  );
}
