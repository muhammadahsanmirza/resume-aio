"use client";

import React from "react";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Education } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

interface Props {
  data: Education[];
  onChange: (data: Education[]) => void;
}

export function EducationSection({ data, onChange }: Props) {
  const addEntry = () => {
    onChange([
      ...data,
      {
        id: generateId(),
        institution: "",
        degree: "",
        field: "",
        startDate: "",
        endDate: "",
        gpa: "",
        details: "",
      },
    ]);
  };

  const updateEntry = (id: string, updates: Partial<Education>) => {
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
        <h3 className="text-sm font-semibold text-gray-800">Education</h3>
        <Button variant="ghost" size="sm" onClick={addEntry}>
          <Plus size={14} className="mr-1" />
          Add
        </Button>
      </div>

      {data.length === 0 && (
        <p className="text-xs text-gray-400">Add your education...</p>
      )}

      {data.map((entry, idx) => (
        <div key={entry.id} className="p-3 bg-gray-50 rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">
              Education {idx + 1}
            </span>
            <button
              onClick={() => removeEntry(entry.id)}
              className="p-1 hover:bg-red-50 rounded"
            >
              <Trash2 size={14} className="text-red-500" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Input
              placeholder="Institution"
              value={entry.institution}
              onChange={(e) => updateEntry(entry.id, { institution: e.target.value })}
            />
            <Input
              placeholder="Degree (e.g., B.Sc.)"
              value={entry.degree}
              onChange={(e) => updateEntry(entry.id, { degree: e.target.value })}
            />
            <Input
              placeholder="Field of Study"
              value={entry.field}
              onChange={(e) => updateEntry(entry.id, { field: e.target.value })}
            />
            <Input
              placeholder="GPA (optional)"
              value={entry.gpa}
              onChange={(e) => updateEntry(entry.id, { gpa: e.target.value })}
            />
            <Input
              type="month"
              placeholder="Start"
              value={entry.startDate}
              onChange={(e) => updateEntry(entry.id, { startDate: e.target.value })}
            />
            <Input
              type="month"
              placeholder="End"
              value={entry.endDate}
              onChange={(e) => updateEntry(entry.id, { endDate: e.target.value })}
            />
          </div>
          <Textarea
            placeholder="Additional details (optional)"
            value={entry.details}
            onChange={(e) => updateEntry(entry.id, { details: e.target.value })}
            rows={2}
          />
        </div>
      ))}
    </div>
  );
}
