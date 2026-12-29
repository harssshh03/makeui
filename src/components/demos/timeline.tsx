"use client";

import { ArmchairIcon, DoorOpenIcon, KeyIcon } from "@phosphor-icons/react";

import { Panel } from "@/components/ui/kit";
import { Timeline } from "@/components/ui/timeline";

export default function Demo() {
  return (
    <Panel className="max-w-100 pb-0">
      <Timeline
        entries={[
          { id: "1", date: "12 Mar", title: "Keys to the workshop", big: true, icon: <KeyIcon className="size-4.5" />, text: "An old net loft with a leaking roof and very good light." },
          { id: "2", date: "2 Apr", title: "Roof fixed" },
          { id: "3", date: "19 May", title: "First chair finished", big: true, icon: <ArmchairIcon className="size-4.5" />, text: "It wobbled. We kept it anyway." },
          { id: "4", date: "8 Jul", title: "Mina joins" },
          { id: "5", date: "30 Aug", title: "Doors open", big: true, icon: <DoorOpenIcon className="size-4.5" />, text: "Forty people came for coffee and eleven left with a stool." },
        ]}
      />
    </Panel>
  );
}
