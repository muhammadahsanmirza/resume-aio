"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { CVListItem } from "@/lib/types";
import { useCVContext } from "@/lib/context";
import { Badge } from "@/components/ui/Badge";
import {
  FileText,
  Copy,
  Trash2,
  Monitor,
  Server,
  Layers,
  Settings,
  Globe,
  EyeOff,
  GitBranch,
} from "lucide-react";

const CATEGORY_CONFIG: Record<
  string,
  { label: string; color: string; icon: React.ReactNode; accent: string }
> = {
  frontend: {
    label: "Frontend",
    color: "bg-purple-100 text-purple-700",
    icon: <Monitor size={13} />,
    accent: "border-l-purple-400",
  },
  backend: {
    label: "Backend",
    color: "bg-green-100 text-green-700",
    icon: <Server size={13} />,
    accent: "border-l-green-400",
  },
  fullstack: {
    label: "Fullstack",
    color: "bg-blue-100 text-blue-700",
    icon: <Layers size={13} />,
    accent: "border-l-blue-400",
  },
  custom: {
    label: "Custom",
    color: "bg-gray-100 text-gray-700",
    icon: <Settings size={13} />,
    accent: "border-l-gray-300",
  },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

export function CVCard({ item }: { item: CVListItem }) {
  const router = useRouter();
  const { duplicateCV, removeCV } = useCVContext();
  const config = CATEGORY_CONFIG[item.category] || CATEGORY_CONFIG.custom;

  return (
    <div
      onClick={() => router.push(`/builder/${item.id}`)}
      className={`group bg-white border border-gray-200 border-l-4 ${config.accent} rounded-xl p-4 hover:shadow-md hover:border-blue-200 hover:border-l-4 transition-all cursor-pointer`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
            <FileText size={16} className="text-gray-400" />
          </div>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.color}`}
          >
            {config.icon}
            {config.label}
          </span>
        </div>
        {/* Action buttons (visible on hover) */}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              duplicateCV(item.id);
            }}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            title="Duplicate"
          >
            <Copy size={13} className="text-gray-400" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (confirm("Delete this CV?")) removeCV(item.id);
            }}
            className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 size={13} className="text-red-400" />
          </button>
        </div>
      </div>

      {/* Title */}
      <h3 className="font-semibold text-gray-900 truncate mb-2 text-sm">
        {item.name}
      </h3>

      {/* Meta row */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-gray-400">
          Updated {timeAgo(item.updatedAt)}
        </span>
        {item.versionCount > 0 && (
          <Badge variant="default">
            <GitBranch size={10} />
            {item.versionCount} {item.versionCount === 1 ? "version" : "versions"}
          </Badge>
        )}
        {item.isPublished ? (
          <Badge variant="success">
            <Globe size={10} />
            Published
          </Badge>
        ) : item.slug ? (
          <Badge variant="default">
            <EyeOff size={10} />
            Draft
          </Badge>
        ) : null}
      </div>
    </div>
  );
}
