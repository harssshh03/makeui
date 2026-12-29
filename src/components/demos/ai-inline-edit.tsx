"use client";

import * as React from "react";

import { AiInlineEdit } from "@/components/ui/ai-inline-edit";

const LINE = "we would like to inform you that your order has been delayed by a period of two days";

const REWRITES: Record<string, string> = {
  Shorter: "your order is two days late",
  Friendlier: "we are sorry, your order is running two days late",
  "Fix mistakes": "we would like to let you know that your order is delayed by two days",
};

/* Stands in for your model. */
async function edit(selected: string, instruction: string) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  if (selected === LINE) return REWRITES[instruction] ?? REWRITES.Shorter!;
  const words = selected.split(" ");
  return instruction === "Friendlier" ? `${selected}, thank you` : words.slice(0, Math.max(1, Math.ceil(words.length * 0.6))).join(" ");
}

export default function Demo() {
  const [text, setText] = React.useState(
    `Hi Ruth, ${LINE}. It is packed and leaves tomorrow morning. You do not need to do anything.`,
  );
  return (
    <div className="flex min-h-80 w-full max-w-lg flex-col justify-start pt-6">
      <AiInlineEdit value={text} onValueChange={setText} onEdit={edit} defaultSelected={LINE} />
    </div>
  );
}
