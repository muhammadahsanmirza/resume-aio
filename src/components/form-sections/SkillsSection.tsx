"use client";

import React from "react";
import { Input } from "@/components/ui/Input";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { Button } from "@/components/ui/Button";
import { SkillGroup } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  data: SkillGroup[];
  onChange: (data: SkillGroup[]) => void;
}

export function SkillsSection({ data, onChange }: Props) {
  const addGroup = () => {
    onChange([...data, { id: generateId(), name: "", skills: [] }]);
  };

  const updateGroup = (id: string, updates: Partial<SkillGroup>) => {
    onChange(data.map((g) => (g.id === id ? { ...g, ...updates } : g)));
  };

  const removeGroup = (id: string) => {
    onChange(data.filter((g) => g.id !== id));
  };

  const handleSkillInput = (id: string, value: string) => {
    const skills = value.split(",").map((s) => s.trimStart());
    updateGroup(id, { skills });
  };

  const toggleDescription = (id: string) => {
    const group = data.find((g) => g.id === id);
    if (!group) return;
    if (group.description !== undefined) {
      updateGroup(id, { description: undefined });
    } else {
      updateGroup(id, { description: "" });
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">Skills</h3>
        <Button variant="ghost" size="sm" onClick={addGroup}>
          <Plus size={14} className="mr-1" />
          Add Group
        </Button>
      </div>

      {data.length === 0 && (
        <p className="text-xs text-gray-400">Add skill groups (e.g., Frontend, Backend, Tools)...</p>
      )}

      {data.map((group) => (
        <div key={group.id} className="p-3 bg-gray-50 rounded-lg space-y-2">
          <div className="flex items-center gap-2">
            <Input
              placeholder="Group name (e.g., Frontend)"
              value={group.name}
              onChange={(e) => updateGroup(group.id, { name: e.target.value })}
              className="flex-1"
            />
            <button
              onClick={() => toggleDescription(group.id)}
              className="p-1.5 rounded hover:bg-gray-200 text-gray-500"
              title={group.description !== undefined ? "Remove description" : "Add description"}
            >
              {group.description !== undefined ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            <button onClick={() => removeGroup(group.id)} className="p-1.5 hover:bg-red-50 rounded">
              <Trash2 size={14} className="text-red-500" />
            </button>
          </div>
          <Input
            placeholder="Skills (comma-separated): React, TypeScript, Next.js"
            value={group.skills.join(", ")}
            onChange={(e) => handleSkillInput(group.id, e.target.value)}
          />
          {group.description !== undefined && (
            <RichTextEditor
              value={group.description}
              onChange={(html) => updateGroup(group.id, { description: html })}
              placeholder="Optional description for this skill group..."
            />
          )}
        </div>
      ))}
    </div>
  );
}
