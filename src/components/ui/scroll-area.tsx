"use client";

import * as React from "react";
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";

import { cn } from "@/lib/utils";

export interface ScrollAreaProps extends React.ComponentProps<"div"> {
  /** Which way it scrolls. */
  axis?: "y" | "x";
  /** Classes for the part that holds the content. */
  inner?: string;
}

/** Thin bar that shows when you scroll or come close, and edges that fade only while there is more. */
export function ScrollArea({ axis = "y", inner, className, children, ...props }: ScrollAreaProps) {
  const y = axis === "y";
  const mask = y
    ? "[mask-image:linear-gradient(to_bottom,transparent,#000_min(28px,var(--scroll-area-overflow-y-start)),#000_calc(100%-min(28px,var(--scroll-area-overflow-y-end))),transparent)]"
    : "[mask-image:linear-gradient(to_right,transparent,#000_min(28px,var(--scroll-area-overflow-x-start)),#000_calc(100%-min(28px,var(--scroll-area-overflow-x-end))),transparent)]";
  return (
    <BaseScrollArea.Root data-slot="scroll-area" className={cn("relative min-h-0 overflow-hidden", className)} {...props}>
      <BaseScrollArea.Viewport className={cn("size-full overscroll-contain rounded-[inherit] outline-none focus-visible:bg-brand/14", mask)}>
        <BaseScrollArea.Content className={inner}>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar
        orientation={y ? "vertical" : "horizontal"}
        className={cn(
          "group/bar flex touch-none p-0.75 opacity-0 transition-opacity duration-200 data-hovering:opacity-100 data-scrolling:opacity-100 data-scrolling:duration-0",
          y ? "w-3 justify-center" : "h-3 flex-col justify-center",
        )}
      >
        <BaseScrollArea.Thumb className={cn("rounded-full bg-fg/22 transition-[width,height,background-color] duration-150 group-hover/bar:bg-fg/45", y ? "w-1 group-hover/bar:w-1.5" : "h-1 group-hover/bar:h-1.5")} />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  );
}
