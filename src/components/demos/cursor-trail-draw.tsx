"use client";

import { CursorTrailDraw } from "@/components/ui/cursor-trail-draw";

export default function Demo() {
  return (
    <CursorTrailDraw>
      <p className="absolute inset-x-0 bottom-5 m-0 text-center text-[13px] text-muted-foreground">Write your name</p>
    </CursorTrailDraw>
  );
}
