"use client";

import { Makeui } from "@/components/ui/brand-marks";
import { Header } from "@/components/ui/header";

export default function Demo() {
  return (
    <div className="@container h-96 w-full rounded-4xl bg-[url(/images/nature/hills-1600.avif)] bg-cover bg-center p-3">
      <Header
        logo={
          <span className="flex items-center gap-2 font-semibold tracking-[-0.03em]">
            <Makeui className="size-6.5" />
            makeui
          </span>
        }
        links={[
          {
            label: "Library",
            href: "#library",
            items: [
              { label: "Components", note: "Buttons, menus, calendars", href: "#components" },
              { label: "Blocks", note: "Parts of a landing page", href: "#blocks" },
              { label: "Screens", note: "Whole pages, ready to fill", href: "#screens" },
              { label: "AI", note: "Chats, plans and answers", href: "#ai" },
            ],
          },
          { label: "Saved", href: "#saved" },
          { label: "GitHub", href: "#github" },
        ]}
        action={{ label: "Browse", href: "#browse" }}
      />
    </div>
  );
}
