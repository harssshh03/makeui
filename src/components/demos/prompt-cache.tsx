"use client";

import * as React from "react";

import { PromptCache, type PromptBlock } from "@/components/ui/prompt-cache";

export default function Demo() {
  const [blocks, setBlocks] = React.useState<PromptBlock[]>([
    { id: "rules", label: "Your instructions", tokens: 1800 },
    { id: "time", label: "Today’s date and weather", tokens: 60, changes: true },
    { id: "book", label: "Trail handbook", tokens: 12400 },
    { id: "ask", label: "The question", tokens: 240, changes: true },
  ]);
  return <PromptCache blocks={blocks} onBlocksChange={setBlocks} />;
}
