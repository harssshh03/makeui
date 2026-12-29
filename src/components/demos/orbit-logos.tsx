"use client";

import { PaperPlaneTiltIcon } from "@phosphor-icons/react";
import { siAirtable, siFigma, siGithub, siGmail, siGoogledrive, siGooglemeet, siNotion, siDiscord } from "simple-icons";

import { OrbitLogos } from "@/components/ui/orbit-logos";

const LOGOS = [siNotion, siFigma, siGithub, siAirtable, siGmail, siGoogledrive, siDiscord, siGooglemeet].map((icon) => ({
  name: icon.title,
  mark: (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d={icon.path} />
    </svg>
  ),
}));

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
