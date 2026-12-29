"use client";

import * as React from "react";

import { InlineEdit } from "@/components/ui/inline-edit";
import { Panel } from "@/components/ui/kit";

export default function Demo() {
  const [title, setTitle] = React.useState("Autumn collection");
  const [owner, setOwner] = React.useState("Mina Okafor");
  const slowly = (set: (v: string) => void) => (v: string) => {
    set(v);
    return new Promise((resolve) => setTimeout(resolve, 700));
  };
  return (
    <Panel className="max-w-80">
      <InlineEdit label="Title" value={title} onSave={slowly(setTitle)} className="text-xl font-semibold tracking-tight" />
      <div className="mt-1 flex items-center gap-2 text-muted-foreground">
        Looked after by <InlineEdit label="Owner" value={owner} onSave={slowly(setOwner)} className="mx-0 -ml-1 font-medium" />
      </div>
    </Panel>
  );
}
