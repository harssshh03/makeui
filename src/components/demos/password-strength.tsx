"use client";

import * as React from "react";

import { field, Panel } from "@/components/ui/kit";
import { PasswordStrength } from "@/components/ui/password-strength";
import { cn } from "@/lib/utils";

export default function Demo() {
  const [text, setText] = React.useState("harbor-lamp-9");
  return (
    <Panel className="flex max-w-80 flex-col gap-4">
      <input aria-label="New password" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} className={cn(field, "h-11")} />
      <PasswordStrength value={text} />
    </Panel>
  );
}
