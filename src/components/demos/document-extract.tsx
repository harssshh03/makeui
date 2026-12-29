"use client";

import * as React from "react";

import { DocumentExtract, type ExtractField } from "@/components/ui/document-extract";

export default function Demo() {
  const [fields, setFields] = React.useState<ExtractField[]>([
    { id: "from", label: "From", value: "Basalt Huts", sure: 0.99 },
    { id: "number", label: "Number", value: "2041", sure: 0.97 },
    { id: "due", label: "Pay before", value: "17 January 2027", sure: 0.62 },
    { id: "total", label: "Total", value: "$348.00", sure: 0.98 },
  ]);
  return (
    <DocumentExtract fields={fields} onFieldChange={(id, value, sure) => setFields((all) => all.map((f) => (f.id === id ? { ...f, value, sure } : f)))}>
      <div className="flex min-h-56 flex-col">
        <div className="flex items-start justify-between gap-2">
          <b data-field="from" className="text-sm font-semibold">
            Basalt Huts
          </b>
          <span data-field="number">No. 2041</span>
        </div>
        <p className="m-0 mt-5">
          Three nights, north hut
          <br />
          Firewood, two baskets
          <br />
          One broken cup
        </p>
        <span className="flex-1" />
        <span className="flex items-baseline justify-between">
          To pay
          <b data-field="total" className="text-base font-semibold">
            $348.00
          </b>
        </span>
        <span data-field="due" className="mt-3 self-start italic">
          by the 17th of Jan, please
        </span>
      </div>
    </DocumentExtract>
  );
}
