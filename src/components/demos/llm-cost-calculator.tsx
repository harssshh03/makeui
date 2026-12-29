"use client";

import { LlmCostCalculator } from "@/components/ui/llm-cost-calculator";

export default function Demo() {
  return (
    <LlmCostCalculator
      models={[
        { id: "wren", name: "Wren", input: 0.3, output: 1.2 },
        { id: "heron", name: "Heron", input: 2, output: 10 },
        { id: "osprey", name: "Osprey", input: 0.9, output: 14 },
      ]}
    />
  );
}
