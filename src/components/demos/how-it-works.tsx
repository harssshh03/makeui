"use client";

import { BootIcon, HouseLineIcon, PencilSimpleIcon } from "@phosphor-icons/react";

import { HowItWorks } from "@/components/ui/how-it-works";

export default function Demo() {
  return (
    <HowItWorks
      title="From wet boots to a tidy notebook"
      steps={[
        { title: "Write it down", text: "Type, talk or take a picture. Big buttons, one hand is enough.", icon: <PencilSimpleIcon /> },
        { title: "Walk on", text: "Notes stay on your phone until there is a signal. Nothing gets lost on the way.", icon: <BootIcon /> },
        { title: "Find it at home", text: "They wait on your computer, sorted by day and by place.", icon: <HouseLineIcon /> },
      ]}
    />
  );
}
