"use client";

import * as React from "react";

import { Btn } from "@/components/ui/kit";
import { TicketTear } from "@/components/ui/ticket-tear";

/** The old lighthouse, with its light on. */
const Lighthouse = () => (
  <svg viewBox="0 0 300 176" preserveAspectRatio="xMaxYMax slice" className="absolute inset-0 size-full">
    <path d="M232 62 60 18v66z" fill="#ffe08a" opacity=".16" />
    <path d="M0 160c60-18 120-10 170-2s90 2 130-14v32H0z" fill="#17163a" />
    <path d="M222 152 227 76h12l5 76z" fill="#f4efff" />
    <path d="M225.4 100h15.2l1.2 18h-17.6zM223.2 134h19.6l1.2 18h-22z" fill="#ff6a4d" />
    <path d="M224 70h18v7h-18zM227 56h12v14h-12zM225 56l8-9 8 9z" fill="#17163a" />
    <circle cx="233" cy="63" r="4.5" fill="#ffe08a" />
  </svg>
);

export default function Demo() {
  const [used, setUsed] = React.useState(false);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <TicketTear title="Stars, from the roof" place="Old lighthouse" when="Fri 18 Sep, 21:30" seat="4B" art={<Lighthouse />} used={used} onUsedChange={setUsed} />
      <Btn tone="quiet" disabled={!used} onClick={() => setUsed(false)}>
        Print a new one
      </Btn>
    </div>
  );
}
