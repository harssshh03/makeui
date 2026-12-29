"use client";

import * as React from "react";
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";

import { InViewTitle } from "@/components/ui/in-view-title";
import { Btn } from "@/components/ui/kit";

export default function Demo() {
  const [turn, setTurn] = React.useState(0);
  return (
    <div className="flex max-w-96 flex-col items-start gap-5">
      <InViewTitle key={turn}>The sea keeps what you give it for a while</InViewTitle>
      <Btn onClick={() => setTurn(turn + 1)}>
        <ArrowCounterClockwiseIcon className="size-4" />
        Again
      </Btn>
    </div>
  );
}
