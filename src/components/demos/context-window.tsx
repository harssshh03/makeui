"use client";

import * as React from "react";

import { ContextWindow } from "@/components/ui/context-window";

export default function Demo() {
  const [dropped, setDropped] = React.useState<string[]>([]);
  return (
    <ContextWindow
      size={128000}
      dropped={dropped}
      onDroppedChange={setDropped}
      pieces={[
        { id: "rules", label: "Your instructions", tokens: 1800, fixed: true },
        { id: "tools", label: "Twelve tools", tokens: 9400, loses: "It can talk, but not do anything" },
        { id: "book", label: "Trail handbook", tokens: 48000, loses: "It will guess about closed paths" },
        { id: "talk", label: "What you said so far", tokens: 36500, loses: "It forgets that you walk with a dog" },
        { id: "photo", label: "Three photos", tokens: 14200, loses: "It no longer sees the broken bridge" },
      ]}
    />
  );
}
