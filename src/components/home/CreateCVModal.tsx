"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { CVCategory } from "@/lib/types";
import { Monitor, Server, Layers, Settings } from "lucide-react";

const CATEGORIES: { value: CVCategory; label: string; icon: React.ReactNode }[] = [
  { value: "frontend", label: "Frontend", icon: <Monitor size={20} /> },
  { value: "backend", label: "Backend", icon: <Server size={20} /> },
  { value: "fullstack", label: "Fullstack", icon: <Layers size={20} /> },
  { value: "custom", label: "Custom", icon: <Settings size={20} /> },
];

interface CreateCVModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, category: CVCategory) => void;
}

export function CreateCVModal({ open, onClose, onCreate }: CreateCVModalProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<CVCategory>("fullstack");

  const handleCreate = () => {
    if (!name.trim()) return;
    onCreate(name.trim(), category);
    setName("");
    setCategory("fullstack");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Create New CV">
      <div className="space-y-4">
        <Input
          label="CV Name"
          placeholder="e.g., Senior Frontend Developer"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          autoFocus
        />

        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">
            Category
          </label>
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all text-sm font-medium ${
                  category === cat.value
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-200 hover:border-gray-300 text-gray-600"
                }`}
              >
                {cat.icon}
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={handleCreate}
            disabled={!name.trim()}
            className="flex-1"
          >
            Create CV
          </Button>
        </div>
      </div>
    </Modal>
  );
}
