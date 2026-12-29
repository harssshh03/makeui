"use client";

import { UpgradePrompt } from "@/components/ui/upgrade-prompt";

export default function Demo() {
  return <UpgradePrompt what="notebooks" have={["Garden", "Birds", "Harbour"]} more={50} plan="Crew" price="$8 a month" />;
}
