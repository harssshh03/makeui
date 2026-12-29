"use client";

import { BatteryHighIcon, HandIcon, LockKeyIcon, MapTrifoldIcon, MicrophoneIcon, WifiSlashIcon } from "@phosphor-icons/react";

import { Features } from "@/components/ui/features";

export default function Demo() {
  return (
    <Features
      title="Small things that matter at minus ten"
      features={[
        { icon: <WifiSlashIcon weight="duotone" />, title: "No signal needed", text: "Everything is saved on your phone first." },
        { icon: <HandIcon weight="duotone" />, title: "Gloves are fine", text: "Big buttons, and nothing important near the edge." },
        { icon: <BatteryHighIcon weight="duotone" />, title: "Easy on the battery", text: "A full day costs about as much as one call." },
        { icon: <MicrophoneIcon weight="duotone" />, title: "Just say it", text: "Hold the side key and talk. It writes it down." },
        { icon: <MapTrifoldIcon weight="duotone" />, title: "Your own map", text: "Each note is a dot. Follow the dots back." },
        { icon: <LockKeyIcon weight="duotone" />, title: "Only yours", text: "Locked before it leaves the phone. We cannot read it." },
      ]}
    />
  );
}
