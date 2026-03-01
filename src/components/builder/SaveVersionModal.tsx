"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useCVContext } from "@/lib/context";
import { GitBranch } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function SaveVersionModal({ open, onClose }: Props) {
  const { currentCV, versions, saveVersion } = useCVContext();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const defaultName = `v${(versions.length + 1)} - ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;

  const handleSave = async () => {
    const versionName = name.trim() || defaultName;
    setSaving(true);
    await saveVersion(versionName);
    setSaving(false);
    setName("");
    onClose();
  };

  if (!currentCV) return null;

  return (
    <Modal open={open} onClose={onClose} title="Save Version">
      <div className="space-y-4">
        <div className="flex items-center gap-3 bg-blue-50 border border-blue-100 rounded-xl p-3">
          <GitBranch size={18} className="text-blue-600 flex-shrink-0" />
          <p className="text-sm text-blue-700">
            This creates an immutable snapshot of the current CV state that you
            can restore later.
          </p>
        </div>

        <Input
          label="Version name"
          placeholder={defaultName}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSave()}
          autoFocus
        />

        <p className="text-xs text-gray-400">
          Leave blank to use: <em>{defaultName}</em>
        </p>

        <div className="flex gap-2 pt-1">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving} className="flex-1">
            {saving ? "Saving..." : "Save Version"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
