"use client";

import { BirdIcon, CloudIcon, CompassIcon, MountainsIcon, TreeIcon, WavesIcon } from "@phosphor-icons/react";

import { LogoCloud } from "@/components/ui/logo-cloud";

export default function Demo() {
  return (
    <LogoCloud
      title="In the pockets of people who work outside"
      logos={[
        { name: "Northline", mark: <CompassIcon weight="fill" />, href: "#northline" },
        { name: "Alder", mark: <TreeIcon weight="fill" />, href: "#alder" },
        { name: "Basalt", mark: <MountainsIcon weight="fill" />, href: "#basalt" },
        { name: "Cirrus", mark: <CloudIcon weight="fill" />, href: "#cirrus" },
        { name: "Tidewell", mark: <WavesIcon weight="bold" />, href: "#tidewell" },
        { name: "Heron", mark: <BirdIcon weight="fill" />, href: "#heron" },
      ]}
    />
  );
}
