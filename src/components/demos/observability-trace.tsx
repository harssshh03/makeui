"use client";

import { ObservabilityTrace } from "@/components/ui/observability-trace";

export default function Demo() {
  return (
    <ObservabilityTrace
      className="max-w-110"
      title="Placing an order"
      spans={[
        { id: "a", name: "POST /orders", service: "Shop", start: 0, ms: 412 },
        { id: "b", name: "Who is it", service: "Accounts", start: 6, ms: 28, parent: "a", detail: "Answered from memory." },
        { id: "c", name: "Reserve items", service: "Stock", start: 38, ms: 246, parent: "a" },
        { id: "d", name: "Read shelf", service: "Stock database", start: 44, ms: 212, parent: "c", detail: "Read 18,400 rows to find 3. It is missing an index." },
        { id: "e", name: "Hold 3 items", service: "Stock database", start: 260, ms: 20, parent: "c" },
        { id: "f", name: "Take payment", service: "Payments", start: 288, ms: 96, parent: "a", detail: "Most of this is the bank." },
        { id: "g", name: "Send receipt", service: "Mail", start: 388, ms: 18, parent: "a" },
      ]}
    />
  );
}
