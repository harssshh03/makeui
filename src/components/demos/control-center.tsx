"use client";

import * as React from "react";
import { AirplaneTiltIcon, BluetoothIcon, FlashlightIcon, LockSimpleIcon, MoonIcon, SpeakerHighIcon, SunIcon, WifiHighIcon } from "@phosphor-icons/react";

import { ControlCenter } from "@/components/ui/control-center";

export default function Demo() {
  const [on, setOn] = React.useState(["wifi", "torch"]);
  const [light, setLight] = React.useState(0.7);
  const [sound, setSound] = React.useState(0.4);
  return (
    <ControlCenter
      value={on}
      onValueChange={setOn}
      tiles={[
        { id: "wifi", label: "Wi-Fi", note: "Harbor Studio", icon: <WifiHighIcon weight="bold" className="size-5.5" />, more: ["Harbor Studio", "Harbor guests", "Mina’s phone"] },
        { id: "focus", label: "Quiet", note: "Until nine", icon: <MoonIcon weight="fill" className="size-5.5" />, more: ["For an hour", "Until nine", "Until tomorrow"] },
        { id: "torch", label: "Torch", icon: <FlashlightIcon weight="fill" className="size-5.5" /> },
        { id: "plane", label: "Flight mode", icon: <AirplaneTiltIcon weight="fill" className="size-5.5" /> },
        { id: "blue", label: "Bluetooth", icon: <BluetoothIcon weight="bold" className="size-5.5" /> },
        { id: "lock", label: "Hold still", icon: <LockSimpleIcon weight="fill" className="size-5.5" /> },
      ]}
      levels={[
        { id: "light", label: "Brightness", icon: <SunIcon weight="fill" className="size-5.5" />, value: light, onChange: setLight },
        { id: "sound", label: "Volume", icon: <SpeakerHighIcon weight="fill" className="size-5.5" />, value: sound, onChange: setSound },
      ]}
    />
  );
}
