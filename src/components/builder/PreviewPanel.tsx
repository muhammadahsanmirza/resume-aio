"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { useCVContext } from "@/lib/context";
import { CVPreview } from "@/components/preview/CVPreview";
import { Maximize2, ZoomIn, ZoomOut } from "lucide-react";

const A4_WIDTH = 794;
const A4_HEIGHT = 1123;
const MIN_SCALE = 0.2;
const MAX_SCALE = 2.0;

type ZoomPreset = "fit" | "75" | "100" | "custom";

export function PreviewPanel() {
  const { currentCV, isSaving } = useCVContext();
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.7);
  const [zoom, setZoom] = useState<ZoomPreset>("fit");

  // ── Preset / fit scaling ──────────────────────────────────────────────────
  useEffect(() => {
    const container = containerRef.current;
    if (!container || zoom === "custom") return;

    const updateScale = () => {
      if (zoom === "fit") {
        const availableWidth = container.clientWidth - 32;
        setScale(Math.min(availableWidth / A4_WIDTH, 1));
      } else if (zoom === "75") {
        setScale(0.75);
      } else {
        setScale(1);
      }
    };

    updateScale();

    if (zoom === "fit") {
      const ro = new ResizeObserver(updateScale);
      ro.observe(container);
      return () => ro.disconnect();
    }
  }, [zoom]);

  // ── Ctrl+wheel / trackpad-pinch zoom ──────────────────────────────────────
  const clamp = (v: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, v));

  const applyWheelZoom = useCallback((deltaY: number) => {
    // Math.pow(0.999, deltaY) gives smooth, deltaY-proportional scaling.
    // Works for both Ctrl+scroll (large deltaY ~100) and trackpad pinch (small deltaY ~1–3).
    const factor = Math.pow(0.999, deltaY);
    setZoom("custom");
    setScale((prev) => clamp(prev * factor));
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault(); // stop browser page-zoom
      applyWheelZoom(e.deltaY);
    };

    // passive: false is required to be able to call preventDefault
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [applyWheelZoom]);

  // ── Manual +/- buttons ────────────────────────────────────────────────────
  const stepZoom = (dir: 1 | -1) => {
    setZoom("custom");
    setScale((prev) => clamp(prev + dir * 0.1));
  };

  if (!currentCV) return null;

  const pct = Math.round(scale * 100);

  return (
    <div className="h-full flex flex-col bg-gray-100">
      {/* Preview toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center gap-1">
          {/* Fit / 75 / 100 presets */}
          <button
            onClick={() => setZoom("fit")}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors ${
              zoom === "fit" ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            <Maximize2 size={12} className="inline mr-1" />
            Fit
          </button>
          <button
            onClick={() => setZoom("75")}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors ${
              zoom === "75" ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            75%
          </button>
          <button
            onClick={() => setZoom("100")}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors ${
              zoom === "100" ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            100%
          </button>

          <div className="w-px h-4 bg-gray-200 mx-1" />

          {/* Manual zoom controls */}
          <button
            onClick={() => stepZoom(-1)}
            className="p-1 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
            title="Zoom out (or Ctrl + scroll down)"
          >
            <ZoomOut size={13} />
          </button>
          <span
            className={`text-xs font-mono w-10 text-center select-none ${
              zoom === "custom" ? "text-blue-600 font-semibold" : "text-gray-400"
            }`}
          >
            {pct}%
          </span>
          <button
            onClick={() => stepZoom(1)}
            className="p-1 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
            title="Zoom in (or Ctrl + scroll up)"
          >
            <ZoomIn size={13} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {isSaving ? (
            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
              Saving...
            </span>
          ) : (
            <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
              Saved
            </span>
          )}
        </div>
      </div>

      {/* Scrollable preview area */}
      <div ref={containerRef} className="flex-1 overflow-auto p-4">
        {/* Outer wrapper reserves the correct height for the scaled content */}
        <div
          className="mx-auto"
          style={{
            width: `${A4_WIDTH * scale}px`,
            height: `${A4_HEIGHT * scale}px`,
            position: "relative",
          }}
        >
          {/* Inner div is at full A4 size and scaled down/up */}
          <div
            style={{
              width: `${A4_WIDTH}px`,
              transformOrigin: "top left",
              transform: `scale(${scale})`,
              position: "absolute",
              top: 0,
              left: 0,
              boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
            }}
          >
            <CVPreview cv={currentCV} />
          </div>
        </div>
      </div>
    </div>
  );
}
