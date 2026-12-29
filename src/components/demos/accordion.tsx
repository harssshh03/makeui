"use client";

import { Accordion } from "@/components/ui/accordion";

export default function Demo() {
  return (
    <Accordion
      defaultOpen={["plan"]}
      items={[
        { id: "plan", title: "Can I change my plan later?", content: "Yes. A bigger plan starts right away and you only pay the difference. A smaller one starts with your next bill." },
        { id: "invoice", title: "Where do I find my invoices?", content: "Under Settings, then Billing. We also send a copy by email each month." },
        { id: "cancel", title: "What happens when I cancel?", content: "Everything keeps working until the end of the time you paid for. You can download your data for 90 days after that." },
      ]}
    />
  );
}
