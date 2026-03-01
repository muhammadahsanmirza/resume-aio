"use client";

import React from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Language, Proficiency } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

const PROFICIENCY_OPTIONS: { value: string; label: string }[] = [
  { value: "native", label: "Native" },
  { value: "fluent", label: "Fluent" },
  { value: "advanced", label: "Advanced" },
  { value: "intermediate", label: "Intermediate" },
  { value: "beginner", label: "Beginner" },
];

interface Props {
  data: Language[];
  onChange: (data: Language[]) => void;
}

export function LanguagesSection({ data, onChange }: Props) {
  const addEntry = () => {
    onChange([
      ...data,
      { id: generateId(), name: "", proficiency: "intermediate" },
    ]);
  };

  const updateEntry = (id: string, updates: Partial<Language>) => {
    onChange(
      data.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const removeEntry = (id: string) => {
    onChange(data.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">Languages</h3>
        <Button variant="ghost" size="sm" onClick={addEntry}>
          <Plus size={14} className="mr-1" />
          Add
        </Button>
      </div>

      {data.length === 0 && (
        <p className="text-xs text-gray-400">Add languages you speak...</p>
      )}

      {data.map((entry) => (
        <div key={entry.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
          <Input
            placeholder="Language"
            value={entry.name}
            onChange={(e) => updateEntry(entry.id, { name: e.target.value })}
            className="flex-1"
          />
          <Select
            options={PROFICIENCY_OPTIONS}
            value={entry.proficiency}
            onChange={(e) =>
              updateEntry(entry.id, { proficiency: e.target.value as Proficiency })
            }
            className="w-36"
          />
          <button
            onClick={() => removeEntry(entry.id)}
            className="p-1.5 hover:bg-red-50 rounded"
          >
            <Trash2 size={14} className="text-red-500" />
          </button>
        </div>
      ))}
    </div>
  );
}
