"use client";

import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useCVContext } from "@/lib/context";
import { CVVersion } from "@/lib/types";
import { GitBranch, RotateCcw, Clock, Loader2 } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function VersionHistoryModal({ open, onClose }: Props) {
  const { currentCV, versions, isLoadingVersions, loadVersions, restoreVersion } =
    useCVContext();
  const [restoringId, setRestoringId] = useState<string | null>(null);

  useEffect(() => {
    if (open && currentCV) {
      loadVersions(currentCV.id);
    }
  }, [open, currentCV, loadVersions]);

  const handleRestore = async (version: CVVersion) => {
    if (!confirm(`Restore to "${version.versionName}"? Current state will be auto-saved first.`))
      return;
    setRestoringId(version.id);
    await restoreVersion(version);
    setRestoringId(null);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Version History">
      <div className="space-y-3 min-h-[200px]">
        {isLoadingVersions ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={24} className="animate-spin text-gray-400" />
          </div>
        ) : versions.length === 0 ? (
          <div className="text-center py-12">
            <GitBranch size={36} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 text-sm">No versions saved yet.</p>
            <p className="text-gray-400 text-xs mt-1">
              Use &quot;Save Version&quot; to create a snapshot.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {versions.map((version, idx) => (
              <div
                key={version.id}
                className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
                  idx === 0
                    ? "border-blue-200 bg-blue-50"
                    : "border-gray-100 bg-gray-50 hover:bg-white"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                      idx === 0
                        ? "bg-blue-500 text-white"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    <GitBranch size={13} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {version.versionName}
                    </p>
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <Clock size={11} />
                      {timeAgo(version.createdAt)}
                    </p>
                  </div>
                </div>
                {idx === 0 ? (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium flex-shrink-0">
                    Latest
                  </span>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleRestore(version)}
                    disabled={restoringId === version.id}
                    className="flex-shrink-0"
                  >
                    {restoringId === version.id ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <RotateCcw size={12} className="mr-1" />
                    )}
                    Restore
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
