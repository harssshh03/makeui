"use client";

import { AiInsightCard } from "@/components/ui/ai-insight-card";

export default function Demo() {
  return (
    <AiInsightCard
      title="Sunday walks doubled since the rain stopped"
      text="Most of it comes from one trail, the harbour loop. It is full by nine, and people leave when they cannot park."
      values={[31, 28, 34, 30, 27, 33, 29, 32, 48, 61, 66, 72]}
      labels={["5 Oct", "12 Oct", "19 Oct", "26 Oct", "2 Nov", "9 Nov", "16 Nov", "23 Nov", "30 Nov", "7 Dec", "14 Dec", "21 Dec"]}
      turn={8}
      format={(v) => `${v} walks`}
      action="Open the second car park"
    />
  );
}
