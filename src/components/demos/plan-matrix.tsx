"use client";

import * as React from "react";

import { PlanMatrix } from "@/components/ui/plan-matrix";

export default function Demo() {
  const [plan, setPlan] = React.useState("solo");
  return (
    <PlanMatrix
      current={plan}
      onPick={setPlan}
      plans={[
        { id: "solo", name: "Solo", price: "$0" },
        { id: "crew", name: "Crew", price: "$8" },
        { id: "org", name: "Park", price: "$36" },
      ]}
      rows={[
        { name: "Notebooks", values: ["3", "50", "No limit"] },
        { name: "People", values: ["1", "12", "200"] },
        { name: "Works offline", values: [true, true, true] },
        { name: "Shared maps", values: [false, true, true] },
        { name: "Own sign-in", values: [false, false, true] },
      ]}
    />
  );
}
