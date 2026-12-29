"use client";

import * as React from "react";
import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";

import { popup } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface HoverCardProps {
  /** The link or name to point at. */
  children: React.ReactElement;
  /** What shows in the card. */
  content: React.ReactNode;
  /** Wait before it opens, in milliseconds. */
  delay?: number;
  side?: "top" | "bottom";
  className?: string;
}

/** Waits a moment, so it does not jump at people who are only passing through. */
export function HoverCard({ children, content, delay = 350, side = "bottom", className }: HoverCardProps) {
  return (
    <BasePreviewCard.Root>
      <BasePreviewCard.Trigger delay={delay} closeDelay={180} render={children} />
      <BasePreviewCard.Portal>
        <BasePreviewCard.Positioner side={side} sideOffset={8} className="z-50">
          <BasePreviewCard.Popup data-slot="hover-card" className={cn(popup, "w-72 p-4 text-left", className)}>
            {content}
          </BasePreviewCard.Popup>
        </BasePreviewCard.Positioner>
      </BasePreviewCard.Portal>
    </BasePreviewCard.Root>
  );
}
