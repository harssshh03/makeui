"use client";

import { DotMatrixLoader } from "@/components/ui/dot-matrix-loader";

const PATTERNS = ["wave", "spiral", "rain", "ring", "blink"] as const;

export default function Demo() {
  return (
    <div className="grid grid-cols-3 gap-x-10 gap-y-8">
      {PATTERNS.map((pattern) => (
        <div key={pattern} className="flex flex-col items-center gap-4 text-[13px] text-muted-foreground">
          <DotMatrixLoader pattern={pattern} label={`Loading, ${pattern}`} />
          {pattern}
        </div>
      ))}
      <div className="flex flex-col items-center gap-4 text-[13px] text-muted-foreground">
        <DotMatrixLoader pattern="spiral" className="text-brand" label="Loading, in colour" />
        in colour
      </div>
    </div>
  );
}
