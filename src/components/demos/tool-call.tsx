"use client";

import * as React from "react";

import { ToolCall } from "@/components/ui/tool-call";

export default function Demo() {
  const [order, setOrder] = React.useState<"working" | "done">("working");
  const [refund, setRefund] = React.useState<"failed" | "working" | "done">("failed");

  React.useEffect(() => {
    if (order === "done") return;
    const timer = setTimeout(() => setOrder("done"), 2600);
    return () => clearTimeout(timer);
  }, [order]);

  React.useEffect(() => {
    if (refund !== "working") return;
    const timer = setTimeout(() => setRefund("done"), 1800);
    return () => clearTimeout(timer);
  }, [refund]);

  return (
    <div className="flex w-full max-w-md flex-col gap-1">
      <ToolCall
        name="customers.find"
        state="done"
        doing="Finding the customer"
        did="Found Ruth Cole"
        input={{ email: "ruth@northfield.example" }}
        output={"id        cus_2041\nsince     March 2024\norders    6"}
        ms={212}
        defaultOpen
      />
      <ToolCall
        name="orders.latest"
        state={order}
        doing="Looking up the last order"
        did="Found the last order"
        input={{ customer: "cus_2041", limit: 1 }}
        output={"#20418    Two rain jackets\ntotal     $96.00\nstatus    Delivered"}
        ms={2580}
      />
      <ToolCall
        name="refunds.create"
        state={refund}
        doing="Refunding one jacket"
        did={refund === "done" ? "Refunded $48.00" : "The bank did not answer"}
        input={{ order: "#20418", amount: "48.00", reason: "Arrived torn" }}
        output={refund === "done" ? "refund    re_881\nstatus    On its way" : "504 after 10 s. Nothing was charged or refunded."}
        ms={refund === "done" ? 1760 : 10000}
        onRetry={() => setRefund("working")}
      />
    </div>
  );
}
