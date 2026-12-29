"use client";

import { UsageMeter } from "@/components/ui/usage-meter";

export default function Demo() {
  return (
    <UsageMeter
      plan="Crew plan"
      resets="Starts again on 1 October"
      passed={0.6}
      onUpgrade={() => undefined}
      limits={[
        { name: "Voice notes", used: 412, of: 500, unit: "minutes" },
        { name: "Letters read", used: 1840, of: 5000 },
        { name: "Pictures", used: 6.2, of: 20, unit: "GB", stays: true },
      ]}
    />
  );
}
