"use client";

import * as React from "react";

import { BillingToggle } from "@/components/ui/billing-toggle";

export default function Demo() {
  const [value, setValue] = React.useState<"month" | "year">("month");
  return <BillingToggle monthly={24} value={value} onValueChange={setValue} />;
}
