"use client";

import * as React from "react";

import { MorphDialog } from "@/components/ui/dialog";
import { Btn, field, Panel } from "@/components/ui/kit";

export default function Demo() {
  const [name, setName] = React.useState("Spring catalogue");
  return (
    <Panel className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="m-0 text-[13px] text-muted-foreground">Project</p>
        <h3 className="m-0 truncate text-[15px] font-semibold">{name}</h3>
      </div>
      <MorphDialog
        trigger={<Btn>Rename</Btn>}
        title="Rename project"
        description="Everyone on the team will see the new name."
        footer={<Btn tone="solid">Save name</Btn>}
      >
        <input aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
      </MorphDialog>
    </Panel>
  );
}
