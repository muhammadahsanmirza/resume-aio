"use client";

import React from "react";
import { Input } from "@/components/ui/Input";
import { PersonalInfo } from "@/lib/types";

interface Props {
  data: PersonalInfo;
  onChange: (data: PersonalInfo) => void;
}

export function PersonalInfoSection({ data, onChange }: Props) {
  const update = (field: keyof PersonalInfo, value: string) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-800">Personal Info</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Full Name"
          placeholder="John Doe"
          value={data.fullName}
          onChange={(e) => update("fullName", e.target.value)}
        />
        <Input
          label="Job Title"
          placeholder="Senior Frontend Developer"
          value={data.title}
          onChange={(e) => update("title", e.target.value)}
        />
        <Input
          label="Email"
          type="email"
          placeholder="john@example.com"
          value={data.email}
          onChange={(e) => update("email", e.target.value)}
        />
        <Input
          label="Phone"
          placeholder="+1 234 567 8900"
          value={data.phone}
          onChange={(e) => update("phone", e.target.value)}
        />
        <Input
          label="Location"
          placeholder="San Francisco, CA"
          value={data.location}
          onChange={(e) => update("location", e.target.value)}
          className="sm:col-span-2"
        />
      </div>
    </div>
  );
}
