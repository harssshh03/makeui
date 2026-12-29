"use client";

import { MetricCard } from "@/components/ui/metric-card";

const DAYS = Array.from({ length: 14 }, (_, i) => new Date(2026, 8, i + 1).toLocaleDateString("en-GB", { day: "numeric", month: "short" }));

export default function Demo() {
  return (
    <div className="grid w-full max-w-104 gap-3 min-[420px]:grid-cols-2">
      <MetricCard label="Orders" steps={DAYS} values={[182, 190, 176, 204, 221, 216, 230, 228, 241, 236, 252, 260, 249, 268]} />
      <MetricCard label="Time to answer" good="down" steps={DAYS} format={(v) => `${v} min`} values={[42, 44, 40, 41, 36, 37, 33, 35, 30, 31, 27, 28, 25, 24]} />
    </div>
  );
}
