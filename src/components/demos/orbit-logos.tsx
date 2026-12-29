"use client";

import { PaperPlaneTiltIcon } from "@phosphor-icons/react";

import { Airtable, Discord, Figma, GitHub, Gmail, GoogleDrive, GoogleMeet, Notion } from "@/components/ui/brand-marks";
import { OrbitLogos } from "@/components/ui/orbit-logos";

const LOGOS = [
  { name: "Figma", mark: <Figma /> },
  { name: "Gmail", mark: <Gmail /> },
  { name: "Notion", mark: <Notion /> },
  { name: "Google Drive", mark: <GoogleDrive /> },
  { name: "Discord", mark: <Discord /> },
  { name: "Airtable", mark: <Airtable /> },
  { name: "GitHub", mark: <GitHub /> },
  { name: "Google Meet", mark: <GoogleMeet /> },
];

export default function Demo() {
  return (
    <OrbitLogos
      logos={LOGOS}
      center={
        <span className="grid size-18 place-items-center rounded-3xl bg-brand text-white">
          <PaperPlaneTiltIcon weight="fill" className="size-8" />
        </span>
      }
    />
  );
}
