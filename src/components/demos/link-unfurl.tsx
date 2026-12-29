"use client";

import { LinkUnfurl, type LinkPreview } from "@/components/ui/link-unfurl";

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const LAKE = {
  site: "fieldnotes.example",
  title: "Four days around the still lake",
  text: "A slow walk with one tent, two stoves and more fog than we asked for.",
  image: "/images/nature/lake-640.avif",
};

async function read(url: string): Promise<LinkPreview> {
  await wait(1100);
  if (!url.includes("fieldnotes")) throw new Error("No answer");
  return LAKE;
}

export default function Demo() {
  return <LinkUnfurl load={read} defaultValue="fieldnotes.example/still-lake" defaultPreview={LAKE} />;
}
