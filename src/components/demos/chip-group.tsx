"use client";

import * as React from "react";

import { ChipGroup } from "@/components/ui/chip-group";

const KINDS = [
  { value: "walk", label: "Walks", count: 24 },
  { value: "food", label: "Food", count: 41 },
  { value: "music", label: "Music", count: 9 },
  { value: "kids", label: "With kids", count: 17 },
  { value: "rain", label: "Good in rain", count: 12 },
  { value: "free", label: "Free", count: 33 },
  { value: "late", label: "Open late", count: 8 },
];

export default function Demo() {
  const [on, setOn] = React.useState(["food"]);
  return (
    <div className="w-full max-w-88">
      <ChipGroup label="Kinds of things to do" chips={KINDS} value={on} onValueChange={setOn} />
    </div>
  );
}
