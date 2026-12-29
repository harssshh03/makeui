"use client";

import * as React from "react";

import { Btn } from "@/components/ui/kit";
import { ProviderStatus } from "@/components/ui/provider-status";

const days = (bad: Record<number, number>) => Array.from({ length: 30 }, (_, i) => bad[i] ?? 1);

export default function Demo() {
  const [broken, setBroken] = React.useState(true);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <ProviderStatus
        providers={[
          { id: "north", name: "Northline", up: !broken, ms: 320, days: days({ 8: 0.94, 21: 0.9, 29: broken ? 0.42 : 0.86 }) },
          { id: "alder", name: "Alder", up: true, ms: 410, days: days({ 3: 0.88 }) },
          { id: "cirrus", name: "Cirrus", up: true, ms: 760, days: days({ 12: 0.6, 13: 0.71, 24: 0.95 }) },
        ]}
      />
      <Btn tone="quiet" onClick={() => setBroken(!broken)}>
        {broken ? "Northline comes back" : "Northline goes down"}
      </Btn>
    </div>
  );
}
