"use client";

import React from "react";
import { RichTextEditor } from "@/components/ui/RichTextEditor";

interface Props {
  data: string;
  onChange: (data: string) => void;
}

export function SummarySection({ data, onChange }: Props) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-800">Professional Summary</h3>
      <RichTextEditor
        value={data}
        onChange={onChange}
        placeholder="A brief summary of your professional background, key skills, and career objectives..."
      />
    </div>
  );
}
