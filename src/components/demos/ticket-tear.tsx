"use client";

import * as React from "react";

import { Btn } from "@/components/ui/kit";
import { TicketTear } from "@/components/ui/ticket-tear";

export default function Demo() {
  const [used, setUsed] = React.useState(false);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-6">
      <TicketTear title="Stars, from the roof" place="Old lighthouse" when="Fri 18 Sep, 21:30" seat="4B" used={used} onUsedChange={setUsed} />
      <Btn tone="quiet" disabled={!used} onClick={() => setUsed(false)}>
        Print a new one
      </Btn>
    </div>
  );
}
