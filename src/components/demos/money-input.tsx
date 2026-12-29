"use client";

import * as React from "react";

import { Choice, Panel, PanelHead } from "@/components/ui/kit";
import { MoneyInput } from "@/components/ui/money-input";

export default function Demo() {
  const [amount, setAmount] = React.useState<number | null>(12480.5);
  const [currency, setCurrency] = React.useState<"USD" | "EUR" | "JPY">("USD");
  const locale = { USD: "en-US", EUR: "de-DE", JPY: "ja-JP" }[currency];
  return (
    <Panel className="flex max-w-80 flex-col gap-3">
      <PanelHead title="Send money" note="To Sofia Lind" />
      <MoneyInput value={amount} onValueChange={setAmount} currency={currency} locale={locale} />
      <Choice
        label="Currency"
        value={currency}
        onValueChange={setCurrency}
        options={[
          { value: "USD", label: "USD" },
          { value: "EUR", label: "EUR" },
          { value: "JPY", label: "JPY" },
        ]}
      />
    </Panel>
  );
}
