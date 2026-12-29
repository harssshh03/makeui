"use client";

import * as React from "react";

import { LensRange } from "@/components/ui/lens-range";

const SIZES = [10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 42, 48, 56, 64, 72, 80, 96];

export default function Demo() {
  const [at, setAt] = React.useState(8);
  const size = SIZES[at] ?? 32;
  return (
    <div className="flex w-full max-w-96 flex-col items-center gap-2 text-fg">
      <div className="grid h-24 place-items-center overflow-hidden font-semibold tracking-tight" style={{ fontSize: size }}>
        Aa
      </div>
      <LensRange label="Text size" values={SIZES} index={at} onIndexChange={setAt} />
    </div>
  );
}
