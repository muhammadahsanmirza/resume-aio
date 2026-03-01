"use client";

import React from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Link, LinkPlatform } from "@/lib/types";
import { generateId, getPlatformLabel } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

const PLATFORM_OPTIONS: { value: string; label: string }[] = [
  { value: "linkedin", label: "LinkedIn" },
  { value: "github", label: "GitHub" },
  { value: "portfolio", label: "Portfolio" },
  { value: "website", label: "Website" },
  { value: "twitter", label: "Twitter" },
  { value: "custom", label: "Custom" },
];

interface Props {
  data: Link[];
  onChange: (data: Link[]) => void;
}

export function LinksSection({ data, onChange }: Props) {
  const addLink = () => {
    onChange([
      ...data,
      { id: generateId(), platform: "linkedin", label: "", url: "" },
    ]);
  };

  const updateLink = (id: string, updates: Partial<Link>) => {
    onChange(
      data.map((link) => (link.id === id ? { ...link, ...updates } : link))
    );
  };

  const removeLink = (id: string) => {
    onChange(data.filter((link) => link.id !== id));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">Links</h3>
        <Button variant="ghost" size="sm" onClick={addLink}>
          <Plus size={14} className="mr-1" />
          Add Link
        </Button>
      </div>

      {data.length === 0 && (
        <p className="text-xs text-gray-400">Add LinkedIn, GitHub, portfolio links...</p>
      )}

      {data.map((link) => (
        <div key={link.id} className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Select
              options={PLATFORM_OPTIONS}
              value={link.platform}
              onChange={(e) =>
                updateLink(link.id, {
                  platform: e.target.value as LinkPlatform,
                  label: link.label || getPlatformLabel(e.target.value as LinkPlatform),
                })
              }
            />
            <Input
              placeholder="Display text"
              value={link.label}
              onChange={(e) => updateLink(link.id, { label: e.target.value })}
            />
            <Input
              placeholder="https://..."
              value={link.url}
              onChange={(e) => updateLink(link.id, { url: e.target.value })}
            />
          </div>
          <button
            onClick={() => removeLink(link.id)}
            className="p-1.5 hover:bg-red-50 rounded-lg mt-0.5"
          >
            <Trash2 size={14} className="text-red-500" />
          </button>
        </div>
      ))}
    </div>
  );
}
