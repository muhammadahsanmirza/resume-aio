"use client";

import React from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Certification } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

interface Props {
  data: Certification[];
  onChange: (data: Certification[]) => void;
}

export function CertificationsSection({ data, onChange }: Props) {
  const addEntry = () => {
    onChange([
      ...data,
      { id: generateId(), name: "", issuer: "", date: "", credentialUrl: "" },
    ]);
  };

  const updateEntry = (id: string, updates: Partial<Certification>) => {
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
        <h3 className="text-sm font-semibold text-gray-800">Certifications</h3>
        <Button variant="ghost" size="sm" onClick={addEntry}>
          <Plus size={14} className="mr-1" />
          Add
        </Button>
      </div>

      {data.length === 0 && (
        <p className="text-xs text-gray-400">Add your certifications...</p>
      )}

      {data.map((entry, idx) => (
        <div key={entry.id} className="p-3 bg-gray-50 rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">
              Certification {idx + 1}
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
              placeholder="Certification Name"
              value={entry.name}
              onChange={(e) => updateEntry(entry.id, { name: e.target.value })}
            />
            <Input
              placeholder="Issuer"
              value={entry.issuer}
              onChange={(e) => updateEntry(entry.id, { issuer: e.target.value })}
            />
            <Input
              placeholder="Date"
              type="month"
              value={entry.date}
              onChange={(e) => updateEntry(entry.id, { date: e.target.value })}
            />
            <Input
              placeholder="Credential URL (optional)"
              value={entry.credentialUrl}
              onChange={(e) =>
                updateEntry(entry.id, { credentialUrl: e.target.value })
              }
            />
          </div>
        </div>
      ))}
    </div>
  );
}
