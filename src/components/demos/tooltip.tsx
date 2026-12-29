"use client";

import { ChatCircleIcon, LinkIcon, TextBIcon, TextItalicIcon, TextUnderlineIcon } from "@phosphor-icons/react";

import { GlidingTooltip, SharedTooltipProvider } from "@/components/ui/tooltip";
import { Btn } from "@/components/ui/kit";

const TOOLS = [
  { label: "Bold", icon: <TextBIcon weight="bold" className="size-4.5" /> },
  { label: "Italic", icon: <TextItalicIcon weight="bold" className="size-4.5" /> },
  { label: "Underline", icon: <TextUnderlineIcon weight="bold" className="size-4.5" /> },
  { label: "Add a link", icon: <LinkIcon weight="bold" className="size-4.5" /> },
  { label: "Leave a comment", icon: <ChatCircleIcon weight="bold" className="size-4.5" /> },
];

export default function Demo() {
  return (
    <SharedTooltipProvider>
      <div className="flex gap-0.5 rounded-2xl bg-bg p-1.5 shadow-[var(--shadow-tactile-surface)]">
        {TOOLS.map((tool) => (
          <GlidingTooltip key={tool.label} label={tool.label}>
            <Btn tone="quiet" size="icon" aria-label={tool.label} className="size-10 rounded-[10px]">
              {tool.icon}
            </Btn>
          </GlidingTooltip>
        ))}
      </div>
    </SharedTooltipProvider>
  );
}
