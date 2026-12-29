"use client";

import * as React from "react";
import { PencilRulerIcon } from "@phosphor-icons/react";

import { InvoiceStudio, type Invoice } from "@/components/ui/invoice-studio";

export default function Demo() {
  const [invoice, setInvoice] = React.useState<Invoice>({
    number: "2026-041",
    to: "Tidewell Boats",
    address: "Pier 4, Oban",
    days: 14,
    tax: 0.25,
    note: "It was a good summer. Thank you.",
    lines: [
      { id: 1, what: "Two days on the water", count: 2, price: 640 },
      { id: 2, what: "Drawings of the hull", count: 6, price: 85 },
      { id: 3, what: "Ferry there and back", count: 1, price: 48.5 },
    ],
  });
  return (
    <InvoiceStudio
      from={{ name: "Sofia Lind", address: "Skuteviken 4, Bergen", logo: <PencilRulerIcon weight="fill" className="size-5 text-[#4f52d9]" /> }}
      date={new Date(Date.UTC(2026, 8, 14))}
      value={invoice}
      onChange={setInvoice}
      onSend={() => new Promise((done) => setTimeout(done, 1000))}
    />
  );
}
