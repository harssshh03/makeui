"use client";

import * as React from "react";

import { OnboardingChecklist } from "@/components/ui/onboarding-checklist";

const STEPS = [
  { id: "shop", title: "Name your shop", note: "You can change it later.", action: "Pick a name" },
  { id: "thing", title: "Add the first thing", note: "A picture and a price is enough to start.", action: "Add something" },
  { id: "bank", title: "Say where the money goes", note: "It arrives every Friday.", action: "Connect a bank" },
  { id: "open", title: "Open the doors", note: "Your link works from that moment.", action: "Open the shop" },
];

export default function Demo() {
  const [done, setDone] = React.useState(["shop"]);
  return (
    <div className="flex min-h-88 w-full flex-col items-center">
      <OnboardingChecklist steps={STEPS} done={done} onAction={(step) => setDone([...done, step.id])} />
    </div>
  );
}
