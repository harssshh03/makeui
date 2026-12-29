import * as React from "react";

import type { LibraryKind } from "@/lib/components-catalog";
import { cn } from "@/lib/utils";

/*
 * One mark for each shelf, drawn for MakeUI on a 20px grid.
 * Solid shapes in two strengths of the text colour, so they need no outline.
 */
const SHAPES: Record<LibraryKind, React.ReactNode> = {
  component: (
    <>
      <rect x="2" y="2" width="7" height="7" rx="2.2" />
      <circle cx="14.5" cy="5.5" r="3.5" opacity=".4" />
      <rect x="2" y="11" width="7" height="7" rx="3.5" opacity=".4" />
      <rect x="11" y="11" width="7" height="7" rx="2.2" />
    </>
  ),
  block: (
    <>
      <rect x="2" y="2.5" width="16" height="6" rx="2.2" />
      <rect x="2" y="10.5" width="9.5" height="7" rx="2.2" opacity=".4" />
      <rect x="13.5" y="10.5" width="4.5" height="7" rx="2" />
    </>
  ),
  screen: (
    <>
      <path d="M5 3h10a3 3 0 0 1 3 3v1.5H2V6a3 3 0 0 1 3-3Z" />
      <path d="M2 9h16v5a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V9Z" opacity=".4" />
    </>
  ),
  ai: (
    <>
      <path d="M10 2a8 8 0 1 0 0 16h5.6a2.4 2.4 0 0 0 2.4-2.4V10a8 8 0 0 0-8-8Z" opacity=".4" />
      <rect x="6" y="7.5" width="1.9" height="5" rx=".95" />
      <rect x="9.05" y="5.8" width="1.9" height="8.4" rx=".95" />
      <rect x="12.1" y="7.5" width="1.9" height="5" rx=".95" />
    </>
  ),
};

export function ShelfIcon({ kind, className }: { kind: LibraryKind; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className={cn("size-5 shrink-0", className)}>
      {SHAPES[kind]}
    </svg>
  );
}

export function SavedIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className={cn("size-5 shrink-0", className)}>
      <path
        d="M10 17.2 3.4 10.6A4.4 4.4 0 0 1 9.6 4.4l.4.4.4-.4a4.4 4.4 0 0 1 6.2 6.2L10 17.2Z"
        opacity=".4"
      />
      <path d="M10 17.2 3.4 10.6A4.4 4.4 0 0 1 9.6 4.4l.4.4v12.4Z" />
    </svg>
  );
}
