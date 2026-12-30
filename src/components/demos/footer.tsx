"use client";

import { Makeui } from "@/components/ui/brand-marks";
import { Footer } from "@/components/ui/footer";

export default function Demo() {
  return (
    <Footer
      name="makeui"
      logo={
        <span className="flex items-center gap-2 text-base font-semibold tracking-[-0.03em]">
          <Makeui className="size-7" />
          makeui
        </span>
      }
      onJoin={() => new Promise((done) => setTimeout(done, 900))}
      small="MIT licensed. Copy it, change it, ship it."
      columns={[
        { title: "Library", links: [{ label: "Components", href: "#components" }, { label: "Blocks", href: "#blocks" }, { label: "Screens", href: "#screens" }, { label: "AI", href: "#ai" }] },
        { title: "More", links: [{ label: "Saved", href: "#saved" }, { label: "GitHub", href: "#github" }, { label: "License", href: "#license" }, { label: "llms.txt", href: "#llms" }] },
      ]}
    />
  );
}
