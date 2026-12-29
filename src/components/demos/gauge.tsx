"use client";

import * as React from "react";
import { MinusIcon, PlusIcon } from "@phosphor-icons/react";

import { Gauge } from "@/components/ui/gauge";
import { Btn, Panel } from "@/components/ui/kit";

export default function Demo() {
  const [heat, setHeat] = React.useState(21);
  return (
    <Panel className="flex w-auto flex-col items-center gap-4 p-6">
      <Gauge label="Living room" unit="°" min={5} max={35} good={[19, 23]} value={heat} />
      <div className="flex gap-2">
        <Btn aria-label="Colder" className="size-10 rounded-full p-0" onClick={() => setHeat(Math.max(5, heat - 1))}>
          <MinusIcon weight="bold" className="size-4" />
        </Btn>
        <Btn aria-label="Warmer" className="size-10 rounded-full p-0" onClick={() => setHeat(Math.min(35, heat + 1))}>
          <PlusIcon weight="bold" className="size-4" />
        </Btn>
      </div>
    </Panel>
  );
}
