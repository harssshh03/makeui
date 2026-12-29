"use client";

import { GenerationStats } from "@/components/ui/generation-stats";

export default function Demo() {
  return (
    <GenerationStats
      model="Heron 4"
      phases={[
        { label: "Waiting", ms: 420 },
        { label: "Thinking", ms: 1650 },
        { label: "Writing", ms: 3900 },
      ]}
      tokensIn={18240}
      cached={15100}
      tokensOut={612}
      cost={0.0184}
    />
  );
}
