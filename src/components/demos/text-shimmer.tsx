"use client";

import * as React from "react";

import { Btn } from "@/components/ui/kit";
import { TextShimmer } from "@/components/ui/text-shimmer";

export default function Demo() {
  const [busy, setBusy] = React.useState(true);
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <TextShimmer on={busy} className="text-2xl font-semibold tracking-[-0.025em]">
        {busy ? "Looking for a quiet table" : "Found one by the window"}
      </TextShimmer>
      <Btn onClick={() => setBusy(!busy)}>{busy ? "Finish" : "Look again"}</Btn>
    </div>
  );
}
