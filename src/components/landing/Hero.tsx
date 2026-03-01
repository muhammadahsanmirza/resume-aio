"use client";

import React from "react";
import Link from "next/link";
import {
  FileText,
  GitBranch,
  Share2,
  Download,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

const FEATURES = [
  {
    icon: <GitBranch size={20} className="text-blue-600" />,
    title: "Version Snapshots",
    desc: "Save named versions of any CV and restore them instantly.",
  },
  {
    icon: <Share2 size={20} className="text-purple-600" />,
    title: "Public Sharing",
    desc: "Publish CVs at a custom URL. Share links that always stay up-to-date.",
  },
  {
    icon: <Download size={20} className="text-green-600" />,
    title: "ATS-Friendly PDF",
    desc: "Generate clean, text-selectable PDFs with one click.",
  },
  {
    icon: <CheckCircle size={20} className="text-orange-600" />,
    title: "Multiple Versions",
    desc: "Frontend, backend, fullstack — keep tailored CVs for every role.",
  },
];

export function Hero() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-xl">
            <FileText size={20} className="text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900">CV Creator</span>
        </div>
        <Link
          href="/auth/sign-in"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          Sign in
          <ArrowRight size={14} />
        </Link>
      </nav>

      {/* Hero */}
      <main className="max-w-6xl mx-auto px-6 pt-16 pb-24 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-blue-200 mb-6">
          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
          Now with cloud sync &amp; sharing
        </div>

        <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
          Your CV, your way.
          <br />
          <span className="text-blue-600">Multiple versions.</span>
        </h1>

        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
          Build ATS-friendly CVs, save version snapshots, and share them with a
          single link — all backed by the cloud.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/auth/sign-in"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3.5 rounded-xl transition-colors text-base shadow-lg shadow-blue-200"
          >
            Get started for free
            <ArrowRight size={16} />
          </Link>
          <p className="text-sm text-gray-400">No credit card required.</p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-20">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="bg-white border border-gray-100 rounded-2xl p-5 text-left shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center mb-3">
                {f.icon}
              </div>
              <h3 className="font-semibold text-gray-900 text-sm mb-1">
                {f.title}
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-8 text-xs text-gray-400 border-t border-gray-100">
        Built with Next.js &amp; Supabase
      </footer>
    </div>
  );
}
