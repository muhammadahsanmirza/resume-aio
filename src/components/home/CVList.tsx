"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useCVContext } from "@/lib/context";
import { CVCard } from "./CVCard";
import { CreateCVModal } from "./CreateCVModal";
import { Button } from "@/components/ui/Button";
import { UserMenu } from "@/components/layout/UserMenu";
import { CVCategory } from "@/lib/types";
import {
  Plus,
  FileText,
  Search,
  Loader2,
} from "lucide-react";

const TABS: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
  { value: "fullstack", label: "Fullstack" },
  { value: "custom", label: "Custom" },
];

export function CVList() {
  const { cvList, isLoadingList, createCV } = useCVContext();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const filtered = cvList
    .filter((cv) => activeTab === "all" || cv.category === activeTab)
    .filter((cv) =>
      search ? cv.name.toLowerCase().includes(search.toLowerCase()) : true
    );

  const handleCreate = async (name: string, category: CVCategory) => {
    const cv = await createCV(name, category);
    if (cv) router.push(`/builder/${cv.id}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top nav */}
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <FileText size={16} className="text-white" />
          </div>
          <span className="font-bold text-gray-900">CV Creator</span>
        </div>
        <UserMenu />
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My CVs</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {cvList.length} {cvList.length === 1 ? "CV" : "CVs"} in your library
            </p>
          </div>
          <Button onClick={() => setShowCreate(true)}>
            <Plus size={16} className="mr-1.5" />
            New CV
          </Button>
        </div>

        {/* Search + tabs */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 max-w-xs">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search CVs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-1 border-b border-gray-200 overflow-x-auto">
            {TABS.map((tab) => {
              const count =
                tab.value === "all"
                  ? cvList.length
                  : cvList.filter((cv) => cv.category === tab.value).length;
              return (
                <button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value)}
                  className={`px-3 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                    activeTab === tab.value
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab.label}
                  {count > 0 && (
                    <span className="ml-1.5 text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        {isLoadingList ? (
          <div className="flex items-center justify-center py-24 gap-3 text-gray-400">
            <Loader2 size={22} className="animate-spin" />
            <span className="text-sm">Loading your CVs...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <FileText size={48} className="mx-auto text-gray-200 mb-4" />
            <h3 className="text-lg font-medium text-gray-500 mb-2">
              {search
                ? `No CVs matching "${search}"`
                : activeTab === "all"
                ? "No CVs yet"
                : `No ${activeTab} CVs`}
            </h3>
            <p className="text-sm text-gray-400 mb-5">
              {search ? "Try a different search term." : "Create your first CV to get started."}
            </p>
            {!search && (
              <Button onClick={() => setShowCreate(true)}>
                <Plus size={16} className="mr-1.5" />
                Create CV
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((item) => (
              <CVCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </main>

      <CreateCVModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}
