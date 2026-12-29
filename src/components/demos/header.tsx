"use client";

import { LeafIcon } from "@phosphor-icons/react";

import { Header } from "@/components/ui/header";

export default function Demo() {
  return (
    <div className="h-96 w-full rounded-4xl bg-[url(/images/nature/hills-1600.avif)] bg-cover bg-center p-3 @container">
      <Header
        logo={
          <span className="flex items-center gap-2 font-semibold tracking-[-0.02em]">
            <LeafIcon weight="fill" className="size-5 text-success" />
            Fieldnote
          </span>
        }
        links={[
          {
            label: "What it does",
            href: "#what",
            items: [
              { label: "Notes", note: "Write with gloves on", href: "#notes" },
              { label: "Maps", note: "Every note knows its place", href: "#maps" },
              { label: "Voice", note: "Talk while you walk", href: "#voice" },
              { label: "Sharing", note: "One notebook, many hands", href: "#sharing" },
            ],
          },
          { label: "Stories", href: "#stories" },
          { label: "Price", href: "#price" },
        ]}
        action={{ label: "Try it", href: "#try" }}
      />
    </div>
  );
}
