"use client";

import * as React from "react";

import { ExpandingSearch } from "@/components/ui/expanding-search";

export default function Demo() {
  const [last, setLast] = React.useState("");
  return (
    <div className="flex w-full max-w-sm flex-col items-end gap-3">
      <div className="flex w-full items-center justify-between gap-3">
        <span className="text-lg font-semibold tracking-tight text-fg">Recipes</span>
        <ExpandingSearch placeholder="Search recipes" onSearch={setLast} />
      </div>
      <p className="m-0 w-full text-sm text-muted-foreground">{last ? `Looking for “${last}”` : "Press the icon"}</p>
    </div>
  );
}
