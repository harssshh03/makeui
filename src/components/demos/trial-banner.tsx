"use client";

import * as React from "react";

import { Btn } from "@/components/ui/kit";
import { TrialBanner } from "@/components/ui/trial-banner";

export default function Demo() {
  const [left, setLeft] = React.useState(9);
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-5">
      <TrialBanner left={left} onKeep={() => setLeft(14)} onDismiss={() => undefined} />
      <Btn tone="quiet" disabled={!left} onClick={() => setLeft(Math.max(0, left - 2))}>
        Two days later
      </Btn>
    </div>
  );
}
