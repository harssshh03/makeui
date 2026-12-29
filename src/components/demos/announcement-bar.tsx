"use client";

import * as React from "react";

import { AnnouncementBar } from "@/components/ui/announcement-bar";
import { Btn } from "@/components/ui/kit";

export default function Demo() {
  const [open, setOpen] = React.useState(true);
  return (
    <div className="h-56 w-full max-w-110 overflow-hidden rounded-3xl bg-bg shadow-[var(--shadow-tactile-surface)]">
      <AnnouncementBar
        open={open}
        onDismiss={() => setOpen(false)}
        news={[
          { id: "map", text: "Offline maps are here.", link: { label: "Try them", href: "#maps" } },
          { id: "walk", text: "Forty new walks in the north.", link: { label: "Look around", href: "#walks" } },
        ]}
      />
      <div className="flex flex-col items-start gap-4 p-6">
        <span className="text-xl font-semibold tracking-tight text-fg">Good morning, Sofia</span>
        {open ? <span className="h-3 w-3/4 rounded-full bg-accent" /> : <Btn onClick={() => setOpen(true)}>Bring the bar back</Btn>}
        <span className="h-3 w-1/2 rounded-full bg-accent" />
      </div>
    </div>
  );
}
