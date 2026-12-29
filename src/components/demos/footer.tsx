"use client";

import { LeafIcon } from "@phosphor-icons/react";

import { Footer } from "@/components/ui/footer";

export default function Demo() {
  return (
    <Footer
      name="Fieldnote"
      logo={
        <span className="flex items-center gap-2 text-base font-semibold tracking-[-0.02em]">
          <LeafIcon weight="fill" className="size-5 text-success" />
          Fieldnote
        </span>
      }
      onJoin={() => new Promise((done) => setTimeout(done, 900))}
      small="Made in Bergen. We keep your notes, not your data."
      columns={[
        { title: "The app", links: [{ label: "What it does", href: "#what" }, { label: "Price", href: "#price" }, { label: "Changes", href: "#changes" }] },
        { title: "Us", links: [{ label: "Stories", href: "#stories" }, { label: "Jobs", href: "#jobs" }, { label: "Say hello", href: "#hello" }] },
      ]}
    />
  );
}
