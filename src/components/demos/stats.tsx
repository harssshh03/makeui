"use client";

import { Stats } from "@/components/ui/stats";

export default function Demo() {
  return (
    <Stats
      title="Eleven years of being rained on"
      stats={[
        { value: 4.2, after: "M", text: "notes written outside" },
        { value: 96, text: "countries, and two boats" },
        { value: 38, after: " days", text: "longest trip without a signal" },
        { value: 0, text: "notes lost" },
      ]}
    />
  );
}
