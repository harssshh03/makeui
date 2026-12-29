"use client";

import { ArmchairIcon, BookOpenIcon, HouseLineIcon, LampIcon, PaintBucketIcon, PlayIcon } from "@phosphor-icons/react";

import { MegaMenuMorph, type MegaMenuSection } from "@/components/ui/mega-menu-morph";

const SECTIONS: MegaMenuSection[] = [
  {
    id: "make",
    label: "Make",
    columns: 2,
    links: [
      { title: "Rooms", note: "Draw it with real sizes", icon: <HouseLineIcon className="size-5" /> },
      { title: "Furniture", note: "From four hundred makers", icon: <ArmchairIcon className="size-5" /> },
      { title: "Light", note: "See it at any hour", icon: <LampIcon className="size-5" /> },
      { title: "Colour", note: "Paint that you can buy", icon: <PaintBucketIcon className="size-5" /> },
    ],
  },
  {
    id: "learn",
    label: "Learn",
    links: [
      { title: "First room in ten minutes", note: "A short film", icon: <PlayIcon className="size-5" /> },
      { title: "Guides", note: "Written by architects", icon: <BookOpenIcon className="size-5" /> },
    ],
  },
  {
    id: "about",
    label: "About",
    links: [
      { title: "Who we are", note: "Nine people and a dog" },
      { title: "Work here", note: "Two open places" },
      { title: "Write to us", note: "We answer in a day" },
    ],
  },
];

export default function Demo() {
  return (
    <div className="flex h-72 w-full justify-center">
      <MegaMenuMorph sections={SECTIONS} defaultOpen="make" />
    </div>
  );
}
