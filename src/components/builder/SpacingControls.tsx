"use client";

import React from "react";
import { useCVContext } from "@/lib/context";
import { SpacingConfig } from "@/lib/types";

export function SpacingControls() {
  const { currentCV, updateCurrentCV } = useCVContext();
  if (!currentCV || currentCV.spacingMode !== "manual") return null;

  const config = currentCV.spacingConfig;

  const update = (key: keyof SpacingConfig, value: number) => {
    updateCurrentCV({
      spacingConfig: { ...config, [key]: value },
    });
  };

  const controls: { key: keyof SpacingConfig; label: string; min: number; max: number; step: number }[] = [
    { key: "sectionGap", label: "Section Gap", min: 4, max: 40, step: 2 },
    { key: "itemGap", label: "Item Gap", min: 2, max: 20, step: 1 },
    { key: "lineHeight", label: "Line Height", min: 1, max: 2, step: 0.05 },
    { key: "marginTop", label: "Top Margin", min: 12, max: 72, step: 4 },
    { key: "marginBottom", label: "Bottom Margin", min: 12, max: 72, step: 4 },
    { key: "marginLeft", label: "Left Margin", min: 12, max: 72, step: 4 },
    { key: "marginRight", label: "Right Margin", min: 12, max: 72, step: 4 },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">
        Spacing Controls
      </h3>
      <div className="space-y-3">
        {controls.map((ctrl) => (
          <div key={ctrl.key}>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-gray-600">{ctrl.label}</label>
              <span className="text-xs text-gray-400 font-mono">
                {config[ctrl.key]}
                {ctrl.key === "lineHeight" ? "x" : "px"}
              </span>
            </div>
            <input
              type="range"
              min={ctrl.min}
              max={ctrl.max}
              step={ctrl.step}
              value={config[ctrl.key]}
              onChange={(e) => update(ctrl.key, parseFloat(e.target.value))}
              className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
