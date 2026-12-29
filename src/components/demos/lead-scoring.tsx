"use client";

import * as React from "react";

import { LeadScoring } from "@/components/ui/lead-scoring";

export default function Demo() {
  const [weights, setWeights] = React.useState<Record<string, number>>({ fit: 6, wants: 8, size: 3 });
  return (
    <LeadScoring
      factors={[
        { id: "fit", label: "Fits us" },
        { id: "wants", label: "Wants it now" },
        { id: "size", label: "Is big" },
      ]}
      weights={weights}
      onWeightsChange={setWeights}
      leads={[
        { id: "1", name: "Leo Martin", note: "Pine steps", facts: { fit: 0.9, wants: 0.35, size: 0.2 } },
        { id: "2", name: "Sofia Lind", note: "Harbour council", facts: { fit: 0.5, wants: 0.6, size: 0.98 } },
        { id: "3", name: "Tom Ito", note: "Two huts", facts: { fit: 0.75, wants: 0.95, size: 0.12 } },
        { id: "4", name: "Ruth Cole", note: "Northfield school", facts: { fit: 0.3, wants: 0.8, size: 0.55 } },
      ]}
    />
  );
}
